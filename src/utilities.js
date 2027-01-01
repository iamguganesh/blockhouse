import { passAccount } from "./family.js";
import { ITEMS } from "./config.js";
import { logDeath, hazard } from "./deaths.js";
import { plotCount, plotLimit, serveBurials } from "./capacity.js";
import { setback, indexPower, falloff, strength } from "./noise.js";
import { countUnit, record } from "./census.js";
import { routeUtilities } from "./grid.js";
export const utilities = {
  water: { name: "Water", unit: "L/day", use: 120, capacity: 7200, range: 24 },
  solar: { name: "Power", unit: "kWh/day", use: 4, capacity: 200, range: 23 },
  recycling: { name: "Waste", unit: "kg/day", use: 1, capacity: 80, range: 28 },
};
export const pollutionRange = 24,
  noiseRange = 15;
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function exposure(home, factories) {
  let air = 0,
    noise = 0;
  for (const f of factories) {
    if (f.cond === 0 || f.abandoned) continue;
    const d = distance(home, f);
    if (f.type === "landfill") {
      air += Math.max(0, 1 - d / 18) * 24;
      continue;
    }
    air += Math.max(0, 1 - d / pollutionRange) * (f.filters ? 12 : 38);
    noise += Math.max(0, 1 - d / noiseRange) * (home.rich ? 12 : 28);
  }
  return {
    air: Math.min(40, Math.round(air)),
    noise: Math.min(28, Math.round(noise)),
  };
}
// Recompute after occupancy, layout or condition changes. Closest homes
// reserve supply first and can draw from multiple nearby facilities.
export function distribute(s) {
  const homes = s.objects.filter((o) => o.units);
  const factories = s.objects.filter(
    (o) => o.type === "factory" || o.type === "landfill",
  );
  const amenities = s.objects.filter(b => ITEMS[b.type]?.benefit);
  for (const b of amenities) b.coveredHomes = 0;
  const clinics = s.objects.filter((o) => o.type === "clinic" && o.cond > 0);
  for (const b of clinics) {
    b.patients = 0;
    b.patientLimit = Math.floor(500 * b.level * (b.funding || 1));
  }
  s.healthShort = 0;
  for (const h of homes) {
    h.population = h.units.reduce((n, u) => n + countUnit(u), 0);
    let waiting = h.population;
    h.clinic = false;
    // Distance determines preference, never eligibility.
    const nearby=clinics.length>1
      ? clinics.slice().sort((a,b)=>distance(h,a)-distance(h,b)) : clinics;
    for (const b of nearby) {
      const n = Math.min(waiting, b.patientLimit - b.patients);
      b.patients += n;
      waiting -= n;
      if (!waiting) {
        h.clinic = true;
        break;
      }
    }
    s.healthShort += waiting;
    h.school = s.objects.some(
      (b) => b.type === "school" && b.cond > 0,
    );

    h.environment = exposure(h, factories);
    h.hall = false;
    let filtered = false;
    for (const b of amenities) {
      if (!(b.cond > 0) || distance(b,h) > (ITEMS[b.type].radius ?? Infinity)) continue;
      b.coveredHomes++;
      if (b.type === "hall") h.hall = true;
      if (b.type === "purifier") filtered = true;
    }
    if (filtered) h.environment.air = Math.round(h.environment.air / 2);
    h.supplies = {};
  }
  if (s.economy) routeUtilities(s);
  const plantsOnline = indexPower(s);
  for (const h of homes) {
    const env = h.environment;
    const loud = factories.find(f => f.type==="factory" && f.cond && !f.abandoned &&
      distance(f,h)<setback(f)) || plantsOnline.find(p => distance(p,h)<setback(p));
    h.noiseConflict = loud ? (loud.type==="factory" ? "Factory" :
      loud.generator ? "Generator" : "Solar plant") + " too close · Keep homes at least " + setback(loud) + " m away" : "";
    if (loud) for (const u of h.units) delete u.expected;
    let power = 0;
    for (const plant of plantsOnline)
      power += falloff(plant, distance(plant, h)) * strength(plant);
    if (!Math.round(power)) continue;
    env.industrialNoise = env.noise;
    env.powerNoise = Math.round(power);
    env.noise = Math.min(38, env.noise + env.powerNoise);
  }
  for (const [type, u] of Object.entries(utilities)) {
    if (s.economy && type !== "recycling") continue;
    if (type === "recycling") {
      refreshWaste(s, homes);
      continue;
    }
    const plants = s.objects.filter((o) => o.type === type);
    for (const plant of plants) {
      plant.used = 0;
      plant.capacity = plant.cond > 0 ? u.capacity * plant.level : 0;
    }
    const pairs = [];
    for (const home of homes) {
      home.supplies[type] = {
        need: home.population * u.use,
        received: 0,
        available: 0,
      };
      for (const plant of plants) {
        const d = distance(home, plant);
        if (d <= u.range) pairs.push({ home, plant, d });
      }
    }
    pairs.sort(
      (a, b) =>
        Number(a.plant.type === "landfill") -
          Number(b.plant.type === "landfill") || a.d - b.d,
    );
    for (const { home, plant } of pairs) {
      const stats = home.supplies[type];
      const amount = Math.min(
        stats.need - stats.received,
        plant.capacity - plant.used,
      );
      stats.received += amount;
      plant.used += amount;
    }
    for (const { home, plant } of pairs)
      home.supplies[type].available += plant.capacity - plant.used;
  }
}
export function totals(s, type) {
  const result = { need: 0, received: 0, capacity: s.intertie?.[type] || 0 };
  for (const o of s.objects) {
    if (o.type === type || (type === "recycling" && o.type === "landfill"))
      result.capacity += o.capacity || 0;
    if (o.supplies) {
      result.need += o.supplies[type].need;
      result.received += o.supplies[type].received;
    }
  }
  return result;
}
export const landfillLimit = (o) =>
  6000 * (o.level || 1) * (o.collectionScale || 1);
export const resourceFor = (o) =>
  o.type === "landfill" ? utilities.recycling : utilities[o.type];
export const publicBuildings = [
  { type: "clinic", special: "Health clinic", group: "Services" },
  {
    type: "school",

    special: "School",
    group: "Services",
  },
  { type: "graveyard", special: "Graveyard", group: "Services" },
];
export function neighbourhoodDay(s, random) {
  if (!s.community) return;
  serveBurials(s);
  const cemeteries = s.objects.filter(
    (o) => o.type === "graveyard" && o.cond > 0,
  );
  for (const o of s.objects) {
    if (!o.units) continue;
    o.waterRisk = s.riverPollution >= 35 && o.supplies?.water?.received > 0;
    const dirty =
      o.waterRisk ||
      o.environment?.air > 8 ||
      o.supplies?.water.received < o.supplies?.water.need ||
      o.waste > 0;
    for (const u of o.units) {
      if (!u.occupied || !u.family) continue;
      for (const p of u.family) {
        p.health = Math.max(
          30,
          Math.min(
            100,
            (p.health ?? 100) + (dirty ? -2 : 2) - (o.waterRisk ? 2 : 0) + (o.clinic ? 2 : 0),
          ),
        );
        if ((s.day - 1) % 30 === 0) p.age = (p.age ?? 30) + 1;
      }
      let elder, cause;
      for (const p of u.family) {
        cause = hazard(s, o, p, random);
        if (cause) {
          elder = p;
          break;
        }
      }
      if (!elder) {
        elder = u.family.find((p) => p.age >= 78);
        if (!elder || (s.day - 1) % 30 || random() > 0.12) continue;
        cause = "Natural causes";
      }
      logDeath(s, o, u, elder, cause);
      if (s.economy) record(s, "deaths");
      u.family = u.family.filter((p) => p !== elder);
      passAccount(u,s.day);
      for (const p of u.family) {
        p.mood -= cemeteries.some((g) => plotCount(g) < plotLimit(g)) ? 2 : 8;
      }
      if (!u.family.length) {
        u.occupied = false;
        u.listAfter = s.day + 1;
      } else u.family[0].budgetFactor ??= elder.budgetFactor ?? 1;
      s.notice = elder.name + " passed away · " + cause + " · Reports → Deaths";
    }
  }
}

// Truck stops only change bin and depot loads, never road or utility connectivity.
export function refreshWaste(s, homes = s.objects.filter((o) => o.units)) {
  let space = false;
  for (const plant of s.objects) {
    if (plant.type !== "landfill" && plant.type !== "recycling") continue;
    plant.collectionScale =
      s.peak >= 35000 ? 50 : s.peak >= 4000 ? 15 : s.peak >= 500 ? 5 : 1;
    plant.used = plant.processed || 0;
    plant.capacity =
      plant.cond > 0 && !plant.emptying
        ? plant.type === "landfill"
          ? Math.min(
              100 * plant.level * plant.collectionScale,
              Math.max(0, landfillLimit(plant) - (plant.stored || 0)),
            )
          : utilities.recycling.capacity * plant.level * plant.collectionScale
        : 0;
    if (plant.capacity > plant.used) space = true;
  }
  for (const h of homes) {
    (h.supplies ??= {}).recycling = {
      need: (h.waste || 0) + (h.picked || 0),
      received: h.picked || 0,
      available: space ? 1 : 0,
    };
  }
}

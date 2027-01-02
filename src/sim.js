import {usingSlot,localCity,storeCity} from "./accountSave.js";
import {outdoorKind} from "./tourism.js";
import {migrateStorage} from "./granary.js";
import { leased, record, migrate, namedLimit, countUnit } from "./census.js";
import { assess, growthFactor, unhappy } from "./wellbeing.js";
import { develop, economyTick, startEconomy, maintain } from "./economy.js";
import { forecast } from "./climate.js";
import { wasteStart } from "./progression.js";
import { initPurchases } from "./purchases.js";
import { dayGoals } from "./goals.js";
import { lifeDay } from "./stories.js";
import { initLand } from "./land.js";
import { payday } from "./banking.js";
import { utilities, neighbourhoodDay } from "./utilities.js";
import { aftershock } from "./bunkers.js";
import { civicDay } from "./civic.js";
import { network, accessRoute } from "./roads.js";
import { closeMonth } from "./progress.js";
import { ITEMS, box2 } from "./config.js";
import { facility, settle } from "./life.js";
const KEY = "blockhouse-v4";
export function normalize(s) {
  // Old regional supplies keep their footprint and capacity. Tankers can
  // finish collecting any wastewater already stored before this update.
  for (const town of [s,s.neighbour]) {
    if (!town) continue;
    migrateStorage(town);
    delete town.riverPollution;
    delete town.riverTreatment;
    for (const o of town.objects || []) {
      if (o.type==="sewer") delete o.outfall;
      if (o.units) delete o.waterRisk;
      if (o.type==="water" && o.regional) o.special="Regional water supply";
    }
  }
  Object.assign(s, {
    v: 4,
    serial: s.serial || 0,
    clock: s.clock ?? 8,
    weather: forecast(s.day||1,Math.floor(s.clock??8)),
    graphics: s.graphics || "high",
    radius: s.radius ?? (s.v < 4 ? 70 : 22),
  });
  // Retire standalone lots once, before rebuilding services and reservations.
  const retired = new Set();
  s.objects = s.objects.filter(o => {
    if (o.type !== "parking") return true;
    retired.add(o.id);
    if (Number.isFinite(o.capital) && o.capital > 0) s.money += o.capital;
    return false;
  });
  if (s.purchases) delete s.purchases.parking;
  if (retired.has(s.lastBuild?.id)) delete s.lastBuild;
  for (const [id, car] of Object.entries(s.vehicles || {}))
    if (retired.has(car.lot)) delete s.vehicles[id];
  // Retain only the stretch between existing junctions and the new edge.
  const old = s.objects.find(
    (o) => o.fixed && (o.gate || o.highway) && !o.north,
  );
  if (old) {
    const diagonal = !!old.corner && Math.abs(old.a) > 0.01;
    old.fixed = false;
    const junctions = network(s.objects).get(old) || [];
    const north = Math.min(
      -51,
      ...s.objects.filter((o) => !o.len).map((o) => o.z - 8),
      ...(s.zones || []).flatMap((q) => q.plots.map(([, z]) => z - 8)),
    );
    const h = highway(north);
    s.objects.push(h);
    if (diagonal) {
      s.objects = s.objects.filter((o) => o !== old);
      if (junctions.length) {
        const edgeX = old.x + (north - old.z) / -Math.tan(old.a);
        const a = Math.min(edgeX, ...junctions.map((p) => p.x));
        const b = Math.max(edgeX, ...junctions.map((p) => p.x));
        if (b - a > 0.05) {
          const x = (a + b) / 2;
          s.objects.push({
            ...make(
              "road",
              x,
              north - (x - edgeX) * Math.tan(old.a),
              old.a,
              (b - a) / Math.cos(old.a),
            ),
            feeder: true,
          });
        }
      }
    } else if (junctions.length || s.objects.some((o) => o.units)) {
      delete old.gate;
      delete old.highway;
      old.feeder = true;
      const x = Math.min(old.x + old.len / 2 - 1, 74);
      if (Math.abs(old.z - north) > 0.1)
        s.objects.push({
          ...make(
            "road",
            x,
            (old.z + north) / 2,
            Math.PI / 2,
            Math.abs(old.z - north),
          ),
          feeder: true,
        });
    } else s.objects = s.objects.filter((o) => o !== old);
    s.radius = Math.max(s.radius, 54, Math.abs(north) + 3);
  }
  for (const o of s.objects) {
    o.id = String(o.id ?? make(o.type, 0, 0).id);
    o.a ??= 0;

    if (o.type === "flat") {
      o.style ??= 0;
      o.units ??= Array.from({ length: o.floors || 1 }, () => ({
        ...unit(),
        rent: o.rent ?? 900,
        occupied: !!o.occupied,
      }));
      o.units = o.units.map((u) => ({ ...unit(), ...u }));
      if (retired.size) for (const u of o.units) for (const p of u.family || []) {
        if (!retired.has(p.dest)) continue;
        Object.assign(p, facility(o).entrance, {
          dest: o.id, path: [], activity: "Home", plan: "Home",
        });
      }
      o.floors = Math.ceil(o.units.length / (o.roomsPerFloor || 1));
    }
  }
  initLand(s);
  settle(s);
  initPurchases(s);
  return s;
}
const unit = () => ({ rent: 900, quality: 1, cond: 100, occupied: false });
export const make = (type, x, z, a = 0, len) => ({
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  type,
  x,
  z,
  a,
  ...(len && { len }),
  ...(type === "flat" && {
    floors: 1,
    style: Math.floor(Math.random() * 3),
    units: [unit()],
  }),
});
export function apartments(o, rent = 900) {
  o.roomsPerFloor = 5;
  o.floors = 2;
  o.units = Array.from({ length: 10 }, () => ({ ...unit(), rent }));
  return o;
}
export function addFloor(o, rent = 900) {
  if (o.deed || o.floors >= 12) return false;
  o.floors++;
  for (let i = 0; i < (o.roomsPerFloor || 1); i++)
    o.units.push({ ...unit(), rent });
  return true;
}
export function occupancy(o) {
  const leased = o.units.filter((u) => u.occupied || u.locals);
  return {
    filled: leased.length,
    total: o.units.length,
    income: leased.reduce((a, u) => a + u.rent, 0),
  };
}

export function setRent(u, rent) {
  if (u.ownerOccupied) return false;
  u.rent = Math.max(100, Math.min(5000, Math.round(rent / 50) * 50));
  delete u.unlisted;
  if (!u.occupied) delete u.expected;
}
export const nextMonthDay = (s) => Math.ceil(s.day / 30) * 30 + 1;
export const raisedRent = (u, amount) => Math.min(5000, u.rent + amount);
export function announceRent(s, o, amount) {
  if (
    o.deed || !Number.isInteger(amount) ||
    amount < 50 ||
    amount % 50 ||
    amount > 5000 - Math.min(...o.units.map((u) => u.rent))
  )
    return false;
  o.rentNotice = { amount, day: nextMonthDay(s) };
  return true;
}

// A household keeps its budget preference between announcements and saves.
// Only the final decision is rolled at renewal.
export function leaveChance(s, o, u, amount, live) {
  const rent = raisedRent(u, amount);
  if (rent <= u.rent) return 0;
  const { fair, score } = demand(s, o, u, live);
  const budget =
    fair *
    (u.family?.[0]?.budgetFactor ?? 1) *
    (u.family?.some((p) => p.job) ? 1.12 : 1);
  return Math.max(
    0.02,
    Math.min(
      0.98,
      0.09 +
        (0.65 * (rent - u.rent)) / u.rent +
        0.75 * (rent / budget - 1) +
        (55 - score) / 220,
    ),
  );
}
function renew(s, o, random, live) {
  const { amount } = o.rentNotice;
  const decisions = [];
  for (const [index, u] of o.units.entries()) {
    const rent = raisedRent(u, amount);
    if (rent === u.rent || u.unlisted) continue;
    if (leased(u)) {
      const left = random() < leaveChance(s, o, u, amount, live);
      decisions.push({
        index,
        name: u.family?.[0]?.name ?? "Local household",
        left,
      });
      if (left) {
        if (s.economy) record(s, "departures", countUnit(u));
        delete u.locals;
        u.occupied = false;
        u.listAfter = s.day + 1;
      }
    }
    setRent(u, rent);
  }
  delete o.rentNotice;
  o.renewals = { day: s.day, decisions };
  return decisions;
}
function highway(z = -51) {
  return {
    ...make("road", 0, z, 0, 180),
    fixed: true,
    highway: true,
    north: true,
  };
}
export function fresh() {
  return normalize({
    v: 4,
    money: 48000,
    day: 1,
    clock: 14,
    radius: 54,
    community: true,
    objects: [highway()],
  });
}
export function createCity() {
  return startEconomy(fresh(), true);
}
export function load() {
  if(usingSlot()){const city=localCity();return city?normalize(city):null;}
  for (const key of [
    KEY,
    "blockhouse-v3",
    "blockhouse-v2",
    "blockhouse-v1",
    "blockhouse",
  ])
    try {
      const s = JSON.parse(localStorage.getItem(key));
      if (
        Array.isArray(s?.objects) &&
        Number.isFinite(s.money) &&
        Number.isFinite(s.day) &&
        s.objects.every(
          (o) => ITEMS[o.type] && Number.isFinite(o.x) && Number.isFinite(o.z),
        )
      )
        return normalize(s);
    } catch {}
  return null;
}
export function save(s) {
  if(s===globalThis.blockhouseVisit) return false;
  try {
    storeCity(s);
    return true;
  } catch {
    return false;
  }
}
export function gap(a, b) {
  const { w, d } = box2(b),
    c = Math.cos(b.a),
    n = Math.sin(b.a),
    x = a.x - b.x,
    z = a.z - b.z;
  return Math.max(
    0,
    Math.hypot(
      Math.max(0, Math.abs(x * c - z * n) - w / 2),
      Math.max(0, Math.abs(x * n + z * c) - d / 2),
    ) - 2.5,
  );
}

export function linked(s, graph = network(s.objects)) {
  const roads = new Set();
  for (const [road, nodes] of graph)
    if (nodes.some((n) => Number.isFinite(n.cost))) roads.add(road);
  return roads;
}
export function demand(s, flat, u, live = linked(s)) {
  const near = (t, r) =>
      s.objects.some(
        (o) =>
          outdoorKind(o.type) === t &&
          o.cond !== 0 &&
          (t !== "road" || live.has(o)) &&
          gap(flat, o) <= r,
      ),
    why = [];
  let score = 35 + u.quality * 12;
  for (const [t, r, pts, msg] of [
    ["road", 3, 15, "No road link to town"],
    ["park", 8, 12, "No park nearby"],
    ["store", 9, 8, "No store nearby"],
    ["security", 12, 16, "Safety"],
    ["lamp", 5, 5, "Dark at night"],
  ])
    if ((flat.rich && t === "security") || (t === "road" ? (flat.roadConnected ?? near(t,r)) : near(t,r))) {
      score +=
        pts +
        2 *
          Math.max(
            0,
            ...s.objects
              .filter((o) => o.type === t && o.cond && gap(flat, o) <= r)
              .map((o) => o.level - 1),
          );
    } else why.push(msg);
  const mood = Math.min(...(u.family || [{ mood: 0 }]).map((p) => p.mood));
  score += mood;
  if (mood < -10) why.push("Neighbour disputes");
  if (flat.rich) score += 8;
  if (!flat.rich && near("store", 0.8)) {
    score -= 10;
    why.push("Store noise next door");
  }
  if (flat.clinic) score += 5;
  if (flat.school) score += 5;
  if (u.family?.some((p) => p.health < 70)) score -= 8;
  if (flat.odor) {
    score -= flat.odor;
    if (flat.pumpOdor) why.push("Pump smell · Move the station at least 8 m away");
    if (flat.backupOdor || !flat.pumpOdor) why.push("Sewage smell · Check pumping capacity on this road network");
  }
  if (flat.environment?.air) {
    score -= flat.environment.air;
    why.push("Air pollution");
  }
  if (
    s.objects.some((o) => o.type === "road" && o.load > 100 && gap(flat, o) < 5)
  ) {
    score -= 8;
    why.push("Traffic noise");
  }
  if (flat.environment?.noise) {
    score -= flat.environment.noise;
    if (flat.environment.powerNoise) why.push("Power equipment noise");
    if (!flat.environment.powerNoise || flat.environment.industrialNoise)
      why.push("Industrial noise");
  }
  if (s.community && flat.supplies)
    for (const [type, resource] of Object.entries(utilities)) {
      if (
        type === "recycling" &&
        (s.peak || 0) < wasteStart &&
        !flat.supplies[type].need
      )
        continue;
      const { need, received, available } = flat.supplies[type];
      const ratio =
        u.occupied && need
          ? received / need
          : Math.min(1, available / resource.use);
      score += ratio * 9 - 3;
      if (ratio < 1) why.push(resource.name + " shortage");
    }
  if (s.economy && flat.satisfaction != null) {
    score = (score + flat.satisfaction) / 2;
    if (s.economy.taxRate > 100) why.push("High taxes");
  }
  score = Math.max(1, score);
  const fair = Math.round(
    (450 + u.quality * 200 + score * 5) * (1 + (s.housingPremium || 0) / 100),
  );
  const ratio = u.rent / fair;
  const chance = Math.min(
    0.92,
    Math.max(
      0.0005,
      (1 + Math.min(10, s.favours || 0) * 0.02) *
        (score / 100) *
        0.33 *
        Math.exp(4 * (1 - ratio)),
    ),
  );
  if (u.rent > fair) {
    score -= (u.rent - fair) / 8;
    why.push("Rent is too high");
  }
  if (u.cond < 60) {
    score -= (60 - u.cond) / 2;
    why.push("Needs repair");
  }
  return {
    score: Math.round(Math.max(0, Math.min(100, score))),
    why,
    fair,
    chance:
      flat.noiseConflict || (s.economy && flat.satisfaction < unhappy)
        ? 0
        : Math.min(0.96, chance * growthFactor(s)),
  };
}
// One application round every two in-game hours. Each offer reserves one room.
export function applications(s, random = Math.random) {
  const stamp = s.day * 24 + Math.floor(s.clock);
  if (!s.community || stamp % 2 || s.round === stamp) return;
  s.round = stamp;
  let reservations = 0;
  if (s.economy) {
    if (s.satisfaction < unhappy || s.census?.named >= namedLimit) return;
    for (const o of s.objects)
      for (const u of o.units || []) if (u.expected) reservations++;
    if (reservations >= 4) return;
  }
  const graph = network(s.objects),
    live = linked(s, graph);
  for (const f of s.objects.filter((o) => o.units)) {
    if (s.economy && (!f.connected || f.abandoned)) continue;
    if (!f.units.some((u) => !leased(u) && !u.unlisted && !u.expected))
      continue;
    if (f.zoned && !accessRoute(graph, f)) continue;
    for (const u of f.units) {
      if (
        !u.unlisted &&
        s.day >= (u.listAfter || 0) &&
        !leased(u) &&
        !u.expected &&
        random() < demand(s, f, u, live).chance
      ) {
        u.expected = true;
        if (s.economy && ++reservations >= 4) return;
      }
    }
  }
}
export function accrue(s) {
  if (s.economy) return economyTick(s);
  for (const f of s.objects)
    for (const u of f.units || [])
      if (u.occupied) s.rentEarned = (s.rentEarned || 0) + u.rent / 720;
}
export function tick(s, random = Math.random) {
  s.notice = "";
  s.day++;
  aftershock(s, random);
  payday(s);
  s.weather = forecast(s.day, 0);
  for (const o of s.objects)
    if (!o.fixed && !o.feeder && !o.units)
      o.cond = Math.max(0, o.cond - 0.6 / o.level);
  maintain(s);

  const graph = network(s.objects),
    live = linked(s, graph);
  const flats = s.objects.filter((o) => o.type === "flat");
  if (s.economy) assess(s);
  const decisions = [];
  for (const f of flats) {
    if (f.deed) continue;
    for (const u of f.units) u.cond = Math.max(0, u.cond - 0.2);
    if (f.rentNotice?.day === s.day) {
      decisions.push(...renew(s, f, random, live));
      continue;
    }
    const available = !s.community && (!f.zoned || accessRoute(graph, f));
    for (const u of f.units) {
      if (!u.occupied && !available) continue;
      const d = demand(s, f, u, live).score;
      if (
        !s.community &&
        !u.unlisted &&
        s.day >= (u.listAfter || 0) &&
        !u.occupied &&
        random() < demand(s, f, u, live).chance
      ) {
        u.occupied = true;
      } else if (
        u.occupied &&
        (d < 40 ||
          f.satisfaction < unhappy ||
          u.family?.some((p) => p.mood <= -35)) &&
        random() < 0.12
      ) {
        s.notice =
          (u.family?.[0]?.name ?? "A household") +
          " moved out " +
          (u.family?.some((p) => p.mood <= -35)
            ? "after neighbourhood disputes"
            : f.environment?.air
              ? "due to pollution"
              : "due to low satisfaction");
        if (s.economy) record(s, "departures", countUnit(u));
        u.occupied = false;
      }
    }
  }
  if (s.economy) migrate(s, random);
  neighbourhoodDay(s, random);
  if (s.community) lifeDay(s, random);
  s.notice = civicDay(s, random) || s.notice;
  settle(s);
  if (s.economy && develop(s, addFloor)) {
    s.redevelop = true;
    settle(s);
  }
  dayGoals(s);
  if ((s.day - 1) % 30) return s.notice;
  const net = closeMonth(s);
  const left = decisions.filter((d) => d.left).length;
  return (
    "Month closed · " +
    (net >= 0 ? "+" : "−") +
    "₹" +
    Math.abs(net) +
    (decisions.length
      ? " · " + (decisions.length - left) + " stayed · " + left + " moved out"
      : " · Tap your balance for details")
  );
}

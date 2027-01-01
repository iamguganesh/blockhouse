import { passAccount } from "./family.js";
import { countUnit, record } from "./census.js";
import { logDeath } from "./deaths.js";
import { network, dist } from "./roads.js";
import { facility } from "./life.js";

export const bunkerRange = 26;
export const bunkerCapacity = o => o.cond > 0 ? 120 * (o.level || 1) : 0;
export const isQuake = e => e?.service === "shelter" && !!e.epicenter;

// One bounded shortest-path search per bunker. Include the walk from each
// entrance to the road. Neither disconnected streets nor motorways are exits.
function paths(objects, homes, sites) {
  const stops = new Map([...homes, ...sites].map(o => [o, null]));
  network(objects.filter(o => !o.highway), stops);
  const options = [];
  for (const site of sites) {
    const start = stops.get(site);
    if (!start) continue;
    const costs = new Map([[start, dist(facility(site).entrance, start)]]);
    const queue = [start];
    while (queue.length) {
      const a = queue.pop();
      for (const b of a.edges) {
        const cost = costs.get(a) + dist(a, b);
        if (cost > bunkerRange || cost >= (costs.get(b) ?? Infinity)) continue;
        costs.set(b, cost);
        queue.push(b);
      }
    }
    for (const home of homes) {
      const end = stops.get(home);
      if (!costs.has(end)) continue;
      const length = costs.get(end) + dist(end, facility(home).entrance);
      if (length <= bunkerRange) options.push({ site, home, length });
    }
  }
  return options.sort((a, b) => a.length - b.length);
}

// The first tremor starts evacuation. Persist reservations, not scene objects,
// so saving and reopening the town cannot grant another batch of places.
export function evacuate(s, hour = s.clock) {
  const e = s.incident;
  if (!isQuake(e) || e.result || hour < (e.opens ?? 0)) return;
  const homes = s.objects.filter(o => o.units && dist(o, e.epicenter) < e.radius);
  const sites = s.objects.filter(o => o.type === "shelter" && bunkerCapacity(o) &&
    dist(o, e.epicenter) <= e.radius + bunkerRange + 20);
  const population = new Map(homes.map(o => [o.id, o.units.reduce((n, u) => n + countUnit(u), 0)]));
  const exposed = [...population.values()].reduce((a, b) => a + b, 0);
  const room = new Map(sites.map(o => [o.id, bunkerCapacity(o)]));
  const trips = [];
  function reserve(home, site, count, arrival) {
    const n = Math.min(count, population.get(home) || 0, room.get(site) || 0);
    if (!n) return;
    population.set(home, population.get(home) - n);
    room.set(site, room.get(site) - n);
    trips.push({ home, site, count: n, arrival });
  }
  for (const trip of e.evacuation?.trips || [])
    reserve(trip.home, trip.site, trip.count, trip.arrival);
  const speed = e.crew ? 10 : 6;
  const start = e.evacuation ? hour : (e.opens ?? 0);
  const waiting = homes.filter(o => population.get(o.id));
  const available = sites.filter(o => room.get(o.id));
  if (start < 24 && waiting.length && available.length) {
    for (const { home, site, length } of paths(s.objects, waiting, available)) {
      const arrival = start + 0.5 + length / speed;
      if (arrival <= 24) reserve(home.id, site.id, Infinity, arrival);
    }
  }
  const inside = trips.reduce((sum, t) => sum + (t.arrival <= hour ? t.count : 0), 0);
  const outside = [...population.values()].reduce((sum, n) => sum + n, 0);
  e.evacuation = { exposed, inside, outside, traveling: exposed - inside - outside, trips };
  return e.evacuation;
}

// Resolve once before migration and ordinary daily mortality. All residents,
// including statistical households, draw an individual survival outcome.
export function aftershock(s, random = Math.random) {
  const e = s.incident;
  const plan = evacuate(s, 24);
  if (!plan) return;
  const seats = new Map();
  for (const t of plan.trips) seats.set(t.home, (seats.get(t.home) || 0) + t.count);
  let deaths = 0;
  for (const o of s.objects) {
    if (!o.units) continue;
    const intensity = 1 - dist(o, e.epicenter) / e.radius;
    if (!(intensity > 0)) continue;
    let remaining = seats.get(o.id) || 0;
    for (const u of o.units) {
      const risk = intensity * (0.08 + (100 - u.cond) * 0.001) *
        (e.crew ? 0.65 : 1) / (1 + 0.22 * ((o.level || 1) - 1));
      const n = countUnit(u);
      const lost = [];
      for (let i = 0; i < n; i++) {
        const sheltered = remaining > 0;
        if (sheltered) remaining--;
        if (random() < risk * (sheltered ? 0.025 : 1)) lost.push(u.occupied ? u.family?.[i] : null);
      }
      // civicDay already applies the direct hit to the target.
      if (o.id !== e.target) u.cond = Math.max(0, u.cond - Math.round(e.damage * intensity * 0.55));
      if (!lost.length) continue;
      deaths += lost.length;
      for (const person of lost) logDeath(s, o, u, person, "Earthquake");
      if (u.occupied) {
        u.family = (u.family || []).filter(p => !lost.includes(p));
        u.occupied = !!u.family.length;
        passAccount(u,s.day);
        for (const p of u.family) p.mood = Math.max(-50, (p.mood || 0) - 8);
        if (u.occupied) u.family[0].budgetFactor ??= lost[0]?.budgetFactor ?? 1;
      } else u.locals -= lost.length;
      if (!countUnit(u)) u.listAfter = s.day + 1;
    }
  }
  if (deaths) record(s, "deaths", deaths);
  e.result = { exposed: plan.exposed, sheltered: plan.inside, deaths, survivors: plan.exposed - deaths };
  delete e.evacuation;
  return e.result;
}

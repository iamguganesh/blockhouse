import { planLine } from "./transit.js";
import { network, dist, project } from "./roads.js";
import { funding, department, privateLot } from "./economy.js";
import { slots } from "./civic.js";
import { utilities } from "./utilities.js";
const grids = new WeakMap(),
  links = new WeakMap();
const keys = ["water", "solar"];
function circuits(s) {
  const graph = network(s.objects, undefined, true),
    roads = new Map(),
    owners = new Map();
  for (const [r, nodes] of graph)
    if (!r.highway && Number.isFinite(nodes[0]?.cost))
      for (const n of nodes) owners.set(n, r);
  for (const road of owners.values()) {
    if (roads.has(road)) continue;
    const grid = { water: [], solar: [] },
      stack = [road];
    while (stack.length) {
      const r = stack.pop();
      if (!r || roads.has(r)) continue;
      roads.set(r, grid);
      for (const n of graph.get(r))
        for (const next of n.edges) stack.push(owners.get(next));
    }
  }
  return roads;
}
function remaining(grid, key) {
  return grid[key].reduce((n, b) => n + b.capacity - b.used, 0);
}
function loadFor(s, n, dense) {
  const units = n * (dense ? 1.5 : 1);
  return {
    water:
      units * utilities.water.use * (s.economy.policies.conservation ? 0.8 : 1),
    solar: units * utilities.solar.use,
  };
}
function served(grid, load) {
  return !!grid && keys.every((k) => remaining(grid, k) >= load[k]);
}
export function ready(s, id, kind) {
  return served(
    grids.get(s)?.get(id),
    loadFor(
      s,
      kind === "house" || kind === "apartment" ? 1 : 2,
      kind === "apartment",
    ),
  );
}
export function readyAt(s, o, kind) {
  return served(
    links.get(s)?.(o),
    loadFor(
      s,
      ["house", "apartment"].includes(kind) ? 1 : 2,
      kind === "apartment",
    ),
  );
}
export function routeUtilities(s) {
  const roads = circuits(s),
    byId = new Map();
  grids.set(s, byId);
  for (const [r, g] of roads) if (r.id) byId.set(r.id, g);
  function link(o) {
    let best = 7 + (o.lotD || 0) / 2,
      grid;
    for (const [r, g] of roads) {
      if (byId.has(o.roadId) && o.roadId !== r.id) continue;
      const d = dist(project(r, o), o);
      if (d <= best) {
        best = d;
        grid = g;
      }
    }
    return grid;
  }
  links.set(s, link);
  const parks = [],
    campuses = [],
    stops = [];
  const routes = (s.lines || [])
    .filter((l) => !planLine(s, l.ids).error)
    .flatMap((l) => l.ids);
  for (const o of s.objects) {
    o.funding = funding(s, department(o));
    if (keys.includes(o.type)) {
      const grid = link(o);
      o.used = 0;
      o.attached = !!grid;
      o.capacity = o.cond
        ? Math.round(utilities[o.type].capacity * o.level * o.funding)
        : 0;
      if (o.capacity && grid) grid[o.type].push(o);
    }
    if (!o.cond) continue;
    if (o.type === "park") parks.push(o);
    if (o.type === "university") campuses.push(o);
    if (routes.includes(o.id)) stops.push(o);
  }
  for (const o of s.objects.filter(privateLot)) {
    const grid = link(o);
    const demand = loadFor(
      s,
      o.units ? Math.max(1, o.population) : Math.max(2, o.staff || 0),
      o.roomsPerFloor,
    );
    o.connected = served(grid, demand);
    o.missing = [];
    if (!grid) o.missing.push("Road to highway");
    for (const k of keys) {
      let need = demand[k],
        available = grid ? remaining(grid, k) : 0;
      if (available < need) o.missing.push(utilities[k].name);
      if (o.units)
        o.supplies[k] = { need, received: o.connected ? need : 0, available };
      if (o.connected)
        for (const b of grid[k]) {
          const take = Math.min(b.capacity - b.used, need);
          b.used += take;
          need -= take;
          if (!need) break;
        }
      if (
        o.roomsPerFloor &&
        !grid?.[k].some((b) => b.level > 1 && b.funding >= 1)
      )
        o.missing.push(utilities[k].name + " extension");
    }
    if (o.roomsPerFloor) {
      if (!stops.some((b) => dist(b, o) <= 30)) o.missing.push("Transit line");
      if (!campuses.some((b) => dist(b, o) <= 50)) o.missing.push("University");
    }
    if (!o.connected) for (const u of o.units || []) delete u.expected;
    o.jobs = slots(o);
    if (!o.jobs && o.staff) o.staff = 0;
    if (s.economy.policies.cleanAir && o.environment)
      o.environment.air = Math.round(o.environment.air / 2);
    o.landValue = Math.max(
      0.6,
      1 +
        (parks.some((b) => dist(b, o) < 15) ? 0.2 : 0) +
        (o.rich ? 0.3 : 0) -
        (o.environment?.air || 0) / 100,
    );
  }
}

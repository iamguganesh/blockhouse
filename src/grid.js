import {sights,appeal,decoration} from "./tourism.js";
import {ITEMS} from "./config.js";
import {available as grainAvailable,unload} from "./granary.js";
import {seasonIndex} from "./climate.js";
import { sewage } from "./sewage.js";
import { farmYield, dripWater, summerWater } from "./farming.js";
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
    const grid = { id: road.id, water: [], solar: [] },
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
// Both construction and the city reports ask the same connected network.
export function serviceIssue(s, kind, id, position) {
  const grid = id != null ? grids.get(s)?.get(id) : links.get(s)?.(position);
  if (!grid) return "Connect the street to the highway";
  const load = loadFor(
    s,
    ["house", "apartment"].includes(kind) ? 1 : 2,
    kind === "apartment",
  );
  for (const key of keys) {
    if (!grid[key].length)
      return key === "water"
        ? "Connect a water tower to this road network"
        : "Connect a solar array to this road network";
    if (remaining(grid, key) < load[key])
      return key === "water"
        ? "Increase water capacity on this network"
        : "Increase power capacity on this network";
  }
  return "";
}
export function ready(s, id, kind) {
  return !serviceIssue(s, kind, id);
}
export function readyAt(s, o, kind) {
  return !serviceIssue(s, kind, null, o);
}
// Placement and simulation must agree on the highway-linked district.
export function drainAt(s, point) {
  return links.get(s)?.(point)?.id;
}
export function routeUtilities(s) {
  const roads = circuits(s),
    byId = new Map();
  grids.set(s, byId);
  for (const [r, g] of roads) if (r.id) byId.set(r.id, g);
  const streetById = new Map([...roads.keys()].filter(r=>!r.controlled).map((r) => [r.id, r]));
  function link(o) {
    const street = streetById.get(o.roadId);
    if (street)
      return dist(project(street, o), o) <= 7 + (o.lotD || 0) / 2
        ? roads.get(street)
        : undefined;
    let best = 7 + (sights[o.type]?ITEMS[o.type].d:(o.lotD || 0)) / 2,
      grid;
    for (const [r, g] of roads) {
      if(r.controlled) continue;
      const d = dist(project(r, o), o);
      if (d <= best) {
        best = d;
        grid = g;
        if(o.type==="granary") o.storageStreet=r.id;
      }
    }
    return grid;
  }
  links.set(s, link);
  // Regional connections feed the same local plants. Additional buildings
  // and extensions still compete for finite network capacity.
  const boost =
    s.peak >= 75000
      ? 128
      : s.peak >= 50000
        ? 96
        : s.peak >= 12000
          ? 48
          : s.peak >= 4000
            ? 24
            : s.peak >= 500
              ? 12
              : s.peak >= 25
                ? 6
                : 1;
  const season=seasonIndex(s.day);
  const decor=[], attractions=[];
  const parks = [],
    campuses = [],
    stops = [];
  const routes = (s.lines || [])
    .filter((l) => !planLine(s, l.ids).error)
    .flatMap((l) => l.ids);
  for (const o of s.objects) {
    o.funding = funding(s, department(o));
    if (o.type === "road") o.drainId = roads.get(o)?.id;
    if (o.type === "sewer") o.drainId = link(o)?.id;
    if (keys.includes(o.type)) {
      const grid = link(o);
      o.used = 0;
      o.attached = !!grid;
      o.capacity = o.cond
        ? Math.round(
            utilities[o.type].capacity *
              (season===1 && o.type==="water" ? .75 :
               season===3 && o.type==="solar" && !o.generator ? .5 : 1) *
              (o.regional ? 5 : o.generator ? 2 : 1) *
              o.level *
              o.funding *
              boost,
          )
        : 0;
      if (o.capacity && grid) grid[o.type].push(o);
    }
    if (!o.cond) continue;
    if (decoration(o.type)) decor.push(o);
    if (sights[o.type]) attractions.push(o);
    if (o.type === "park" || o.type==="gardens") parks.push(o);
    if (o.type === "university") campuses.push(o);
    if (routes.includes(o.id)) stops.push(o);
  }
  for(const o of attractions){
    o.connected=!!link(o);
    o.appeal=appeal(o,decor);
  }
  // A single shared quota per resource across all linked districts.
  // Local plants dispatch first, and imports cannot be re-exported.
  s.importsUsed={};
  for (const key of keys) {
    const capacity=s.intertie?.[key]||0;
    if (!capacity) continue;
    const supply={capacity,used:0};
    for (const grid of new Set(roads.values())) grid[key].push(supply);
    s.importsUsed[key]=supply;
  }
  const event=s.streetEvent;
  const outage=event?.kind==="outage" && event.end>s.day*24+s.clock &&
    s.objects.find(o=>o.id===event.road);
  const markets = [];
  for(const o of s.objects) if(o.type==="granary"){
    o.storageStreet=o.roadId;
    const grid=link(o);
    o.marketId=grid?.id;
    o.connected=o.attached=!!grid;
    markets.push([o,grid]);
  }
  for (const o of s.objects.filter(privateLot)) {
    const grid = link(o);
    const demand = loadFor(
      s,
      o.units
        ? Math.max(1, o.population)
        : Math.max(2, (o.staff || 0) + (o.localStaff || 0)),
      o.roomsPerFloor,
    );
    o.roadConnected = !!grid;
    o.marketId = grid?.id;
    o.serviceDemand = demand;
    const blackout=outage && (o.roadId ? o.roadId===outage.id : dist(project(outage,o),o)<6);
    o.connected = !blackout && served(grid, demand);
    o.missing = [];
    if (!grid) o.missing.push("Road to highway");
    for (const k of keys) {
      let need = demand[k],
        available = grid && !(blackout && k==="solar") ? remaining(grid, k) : 0;
      if (available < need) o.missing.push(utilities[k].name);
      if (o.units)
        o.supplies[k] = { need, received: available >= need ? need : 0, available };
      if (grid && (o.connected || (o.units && available >= need)))
        for (const b of grid[k]) {
          const take = Math.min(b.capacity - b.used, need);
          b.used += take;
          need -= take;
          if (!need) break;
        }
      if (
        o.roomsPerFloor &&
        !grid?.[k].some((b) => (b.regional || b.level > 1) && b.funding >= 1)
      )
        o.missing.push(utilities[k].name + " extension");
    }
    if (o.roomsPerFloor) {
      if (!stops.some((b) => dist(b, o) <= 30)) o.missing.push("Transit line");
      if (
        (s.peak >= 12000 || !s.peak) &&
        !campuses.some(b=>b.cond>0)
      )
        o.missing.push("University");
    }
    if (!o.connected) for (const u of o.units || []) delete u.expected;
    if (!o.units)
      o.jobScale =
        s.peak >= 35000 ? 32 : s.peak >= 4000 ? 12 : s.peak >= 500 ? 4 : 1;
    o.jobs = slots(o);
    if (o.type === "farm" || o.type === "store") markets.push([o, grid]);
    if (!o.jobs && o.staff) o.staff = 0;
    if (s.economy.policies.cleanAir && o.environment)
      o.environment.air = Math.round(o.environment.air / 2);
    o.landValue = o.baseLandValue = Math.max(
      0.6,
      1 +
        (parks.some((b) => dist(b, o) < 15) ? 0.2 : 0) +
        (o.rich ? 0.3 : 0) -
        (o.environment?.air || 0) / 100,
    );
  }
  // Field irrigation is interruptible. Reserve all ordinary building loads first.
  unload(s.objects);
  const fields=new Map();
  for(const [farm,grid] of markets) if(farm.type==="farm"){
    farm.irrigated=false;
    farm.fieldWater=farm.fieldNeed=0;
    if(farm.fieldGrain || season===3 || !grid || !farm.connected || !farm.cond || farm.abandoned) continue;
    if(season===1){
      farm.fieldNeed=summerWater(farm);
      if(!fields.has(grid)) fields.set(grid,{farms:[],need:0});
      const district=fields.get(grid);
      district.farms.push(farm);
      district.need+=farm.fieldNeed;
    }else if(farm.drip && remaining(grid,"water")>=dripWater){
      drawWater(grid.water,dripWater);
      farm.irrigated=true;
    }
  }
  if(fields.size) waterSummerFields(fields,s.importsUsed.water);
  sewage(s);
  produceNetworks.set(s, markets);
  updateHarvest(s);
}
function drawWater(sources,need){
  let drawn=0;
  for(const tower of sources){
    const take=Math.min(need-drawn,Math.max(0,tower.capacity-tower.used));
    tower.used+=take;
    drawn+=take;
    if(drawn>=need) break;
  }
  return drawn;
}

// Each district uses local surplus first. Share the single regional quota
// proportionally across unmet demand so placement order cannot starve a field.
function waterSummerFields(fields,imports){
  let shortage=0;
  for(const [grid,district] of fields){
    district.local=drawWater(grid.water.filter(t=>t!==imports),district.need);
    shortage+=district.need-district.local;
  }
  const fraction=imports && shortage ? drawWater([imports],shortage)/shortage : 0;
  for(const {farms,need,local} of fields.values()){
    const share=(local+(need-local)*fraction)/need;
    for(const farm of farms){
      farm.fieldWater=farm.fieldNeed*share;
      farm.irrigated=!!farm.drip && share>0;
    }
  }
}
const produceNetworks = new WeakMap();
// Refresh after hiring without recalculating the road graph.
export function updateHarvest(s) {
  const markets = produceNetworks.get(s);
  if (!markets?.length) return;
  unload(s.objects);
  for (const [, grid] of markets) if (grid) grid.harvest = grid.orders = 0;
  for (const [o, grid] of markets) {
    if (o.type === "farm") {
      o.winter=seasonIndex(s.day)===3;
      o.harvest=farmYield(o,s.day);
    }else if(o.type==="granary" && grid){
      grid.harvest+=grainAvailable(o);
    }
    if (o.type === "store") {
      o.produceNeed =
        o.connected && o.cond && !o.abandoned
          ? 12 * ((o.staff || 0) + (o.localStaff || 0) + (o.visitingStaff || 0))
          : 0;
      o.localShare = 0;
      if (grid && o.produceNeed) {
        grid.orders = (grid.orders || 0) + o.produceNeed;
      }
    }
  }
  for (const [shop, grid] of markets)
    if (shop.produceNeed && grid)
      shop.localShare = (shop.trade?.day===s.day ? shop.trade.produceShare : null) ??
        Math.min(1, grid.harvest / grid.orders);
}

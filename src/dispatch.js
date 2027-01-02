import { queueDelay } from "./errands.js";
import { sewage } from "./sewage.js";
import { eveningTrips, patrolPass, dessertNight } from "./evening.js";
import { activePeople } from "./life.js";
import {lotForSale,exportOffer,operational,stocked} from "./granary.js";
import { levy,collectGrain,finishExport } from "./commerce.js";
import { reverseIfNeeded } from "./intersection.js";
import { laneGap, obstructed } from "./spacing.js";
import { dispatchHearses, inter } from "./deaths.js";
import { serveBurials } from "./capacity.js";
import { collectionEnabled } from "./progression.js";
import { speedFactor } from "./streets.js";
import { stopGap } from "./junctions.js";
import { serviceMap, dist, rampPose } from "./roads.js";
import { refreshWaste, landfillLimit } from "./utilities.js";

export const units = {
  security: "Police",
  icecream: "Ice cream van",
  patrol: "Night patrol",
  firehouse: "Fire engine",
  clinic: "Ambulance",
  waste: "Garbage truck",
  tanker: "Sewage tanker",
  hearse: "Hearse",
  freight: "Freight truck",
  commuter: "Regional shuttle",
};
export const activeIncident = (s) =>
  s.incident && s.clock >= (s.incident.opens || 0) ? s.incident : null;
const depot = (o) => ["landfill", "recycling"].includes(o.type);
const lookup = (s, id) => s.objects.find((b) => b.id === id);
const cache = new WeakMap();
function routes(s) {
  let graph = cache.get(s);
  if (!graph) {
    graph = serviceMap(s.objects);
    cache.set(s, graph);
  }
  return graph;
}
export function invalidateRoutes(s) {
  cache.delete(s);
  // A removed street must not let a truck finish its old route across grass.
  for (const t of s.trips || []) {
    const from = lookup(s, t.from),
      to = lookup(s, t.to);
    const path = from && to && routes(s)(from, to);
    if (
      !from?.cond ||
      !to ||
      !lookup(s, t.base)?.cond ||
      !path ||
      path.length !== t.path.length ||
      path.some((p, i) => dist(p, t.path[i]) > 0.03)
    ) {
      t.cancelled = true;
      if (t.kind === "freight") {
        const mill = lookup(s, t.mill);
        if(t.grainExport){
          if(mill?.shipment?.id===t.id) delete mill.shipment;
        }else if (mill && !t.grainBuyer) mill[t.order] = (mill[t.order] || 0) + t.quantity;
      }
      if (t.fee && !t.returning) s.money += t.fee;
      if (t.kind==="tanker" && t.returning && t.liters && from) {
        from.backlog=(from.backlog||0)+t.liters-(t.tankLiters||0);
        from.pickupTank=(from.pickupTank||0)+(t.tankLiters||0);
        sewage(s);
      }
      if (t.kind === "waste")
        for (const [id, kg] of Object.entries(t.cargo)) {
          const home = lookup(s, id);
          if (home) {
            home.waste = (home.waste || 0) + kg;
            home.picked = Math.max(0, (home.picked || 0) - kg);
          }
        }
    }
  }
  s.trips = (s.trips || []).filter((t) => !t.cancelled);
}
function depart(t, from, to, path) {
  const first = path[0],
    next = path[1];
  Object.assign(t, {
    from: from.id,
    to: to.id,
    path,
    x: first.x,
    z: first.z,
    index: 1,
    angle: next ? Math.atan2(next.x - first.x, next.z - first.z) : t.angle || 0,
    wait: 0,
    velocity: 0,
  });
}
function launch(s, kind, base, to, path) {
  s.nextTrip = (s.nextTrip || 0) + 1;
  const t = { id: s.nextTrip, kind, base: base.id, cargo: {}, queued: true };
  depart(t, base, to, path);
  (s.trips ??= []).push(t);
  return t;
}
// One minibus per stop, shared by workers from the same household
// or workplace. The remote half of the journey follows the timetable.
export function shuttleRun(s,stop,outbound,riders,destination,homeEast) {
  const gate=s.objects.find(o=>o.highway && o.cond);
  if (!gate || !stop?.cond) return;
  const [from,to]=outbound?[stop,gate]:[gate,stop];
  const path=routes(s)(from,to);
  if (!path?.length) return;
  const t=launch(s,"commuter",from,to,path);
  Object.assign(t,{riders,destination,homeEast,shift:s.day,morning:s.clock<16});
  return t;
}
export function assigned(s) {
  return s.trips?.find(
    (t) =>
      t.event === s.incident?.day &&
      t.kind === s.incident?.service &&
      !t.returning,
  );
}
export function responseOption(s) {
  const e = activeIncident(s);
  if (!e || e.safe || !units[e.service] || assigned(s)) return null;
  const target = lookup(s, e.target);
  if (!target) return null;
  const stations = s.objects
    .filter((o) => o.cond !== 0 && (o.type === e.service || o.highway))
    .sort(
      (a, b) =>
        Number(!!a.highway) - Number(!!b.highway) ||
        dist(a, target) - dist(b, target),
    );
  for (const base of stations) {
    const path = routes(s)(base, target);
    if (path)
      return {
        base,
        target,
        path,
        price: base.highway ? Math.ceil(e.loss / 4) : 0,
      };
  }
  return null;
}
export function dispatch(s, automatic = false) {
  const option = responseOption(s);
  if (!option || option.price > s.money || (automatic && option.price))
    return false;
  const { price, base, target, path } = option;
  s.money -= price;
  Object.assign(launch(s, s.incident.service, base, target, path), {
    event: s.incident.day,
    fee: price,
  });
  return true;
}
export function vehicleName(s, t) {
  return t.kind === "waste" && lookup(s, t.base)?.type === "recycling"
    ? "Recycling truck"
    : units[t.kind];
}
export function tripStatus(s, t) {
  if(t.grainExport) return "Grain export · "+t.quantity+" kg · "+(t.loading?"Loading":"To highway");
  if(t.grainBuyer) return "Barn buyer · "+(t.order==="outgoing"?"Returning":t.wait?"Loading":"To storage")+" · "+t.quantity+" kg";
  if (t.kind==="commuter") return "Regional shuttle · "+t.riders.map(r=>r.name).join(", ")+
    (t.queued?" · Waiting for traffic":" · To "+t.destination);
  if (t.kind === "tanker") return "Sewage tanker · " + (t.queued ? "Waiting for traffic" :
    t.returning ? "Returning with "+Math.round(t.liters)+" L" :
    t.wait ? "Cleaning drain" : t.emergency ? "To sewage backup" : "Drain maintenance");
  if (t.kind === "icecream" || t.kind === "patrol")
    return (
      vehicleName(s, t) +
      " · " +
      (t.returning
        ? "Returning"
        : t.kind === "patrol"
          ? "On rounds"
          : t.wait
            ? "Serving cones"
            : "To the neighbourhood")
    );
  if (t.kind === "freight")
    return (
      (t.order === "incoming"
        ? t.wait
          ? "Unloading"
          : "Import"
        : t.loading
          ? "Loading"
          : "Export") +
      " · " +
      t.quantity +
      " units"
    );
  if (t.kind === "hearse")
    return (
      "Hearse · " +
      (t.returning ? "To graveyard" : t.wait ? "Collecting" : "To home")
    );
  const phase = t.returning
    ? "Returning"
    : t.transfer
      ? "Landfill pickup"
      : t.wait > 0
        ? t.kind === "waste"
          ? "Lifting bin"
          : "On scene"
        : "En route";
  return (
    vehicleName(s, t) +
    " · " +
    phase +
    (t.kind === "waste"
      ? " · " + weight(t) + " kg · " + Object.keys(t.cargo).length + " stops"
      : "")
  );
}
function weight(t) {
  return t.bulk || Object.values(t.cargo).reduce((n, v) => n + v, 0);
}
function available(b) {
  const room =
    b.type === "landfill" ? landfillLimit(b) - (b.stored || 0) : Infinity;
  return Math.min(
    room,
    (b.type === "landfill" ? 100 : 80) * b.level * (b.collectionScale || 1) -
      (b.processed || 0),
  );
}
export function baseStatus(s, base) {
  if (!base.cond) return "Repair";
  if (s.trips?.some((t) => t.base === base.id)) return "Dispatched";
  if (!depot(base)) return "Standby";
  if (base.emptying)
    return recyclerFor(s, base) ? "Recycling queued" : "No linked recycler";
  if (base.type === "landfill" && base.stored >= landfillLimit(base))
    return "Full";
  if (s.clock < 6 || s.clock >= 21) return "Starts 06:00";
  if (available(base) <= 0) return "Daily limit";
  const waiting = s.objects.filter(
    (o) => (o.units || o.type === "bin") && o.waste > 0,
  );
  if (waiting.length && !waiting.some((home) => routes(s)(base, home)))
    return "No road to bins";
  return "Standby";
}
function stop(s, base, from, t) {
  const load = t ? weight(t) : 0;
  if (
    load >= available(base) ||
    load >= Math.round(100 * Math.sqrt(base.collectionScale || 1))
  )
    return false;
  const candidates = s.objects
    .filter(
      (o) =>
        (o.units || o.type === "bin") &&
        o.waste > 0 &&
        !s.trips?.some(
          (other) => other !== t && other.to === o.id && other.kind === "waste",
        ),
    )
    .sort(
      (a, b) =>
        (a.collected || 0) - (b.collected || 0) ||
        dist(from, a) - dist(from, b),
    );
  for (const home of candidates) {
    const path = routes(s)(from, home);
    if (!path) continue;
    if (t) depart(t, from, home, path);
    else launch(s, "waste", base, home, path);
    return true;
  }
  return false;
}
export function recyclerFor(s, site) {
  return s.objects.find(
    (o) => o.type === "recycling" && o.cond && routes(s)(o, site),
  );
}
function transfer(s, base) {
  if (base.type !== "recycling" || available(base) <= 0) return false;
  for (const site of s.objects) {
    if (
      site.type !== "landfill" ||
      !site.emptying ||
      !site.cond ||
      !site.stored ||
      s.trips?.some((t) => t.transfer === site.id)
    )
      continue;
    const path = routes(s)(base, site);
    if (!path) continue;
    const trip = launch(s, "waste", base, site, path);
    trip.transfer = site.id;
    return true;
  }
  return false;
}
// One visual shipment per batch. Commerce posts duties once, independent of frame rate.
export function dispatchExport(s,farm){
  const offer=exportOffer(farm,s.day);
  if(farm.shipment || farm.lastExport?.day===s.day) return "Order already taken";
  if(!operational(farm)) return "Check storage condition and road access";
  if(stocked(farm)<offer.kg) return "Need "+(offer.kg-stocked(farm))+" kg more grain";
  const trucks=(s.trips||[]).filter(t=>t.kind==="freight");
  if(trucks.some(t=>t.mill===farm.id)) return "Wait for the buyer to leave";
  if(trucks.length>=(s.graphics==="low"?4:10)) return "All freight trucks are busy";
  const gate=s.objects.find(o=>o.highway && o.cond);
  const path=gate && routes(s)(farm,gate);
  if(!path || path.length<2) return "Connect the farm to the highway";
  const t=launch(s,"freight",farm,gate,path);
  Object.assign(t,{mill:farm.id,grainExport:true,order:"outgoing",quantity:offer.kg,loading:true});
  // Reserve the sacks until delivery. Removing the road releases the hold.
  farm.shipment={...offer,id:t.id,due:s.day*24+s.clock+offer.hours};
}

function freight(s) {
  const gate = s.objects.find((o) => o.highway && o.cond);
  if (!gate) return;
  const active = (s.trips || []).filter((t) => t.kind === "freight");
  let free = (s.graphics === "low" ? 4 : 10) - active.length;
  if (free <= 0) return;
  const delay = queueDelay([...(s.trips||[]),...activePeople(s).map(p=>p.shopCar),
    ...Object.values(s.vehicles||{}).filter(v=>["Arriving","Leaving"].includes(v.status))]);
  const producers = s.objects.filter(
    (o) =>
      ((o.type === "factory" && (o.incoming || o.outgoing)) ||
       (o.type==="granary" && s.clock>=14 && s.clock<20 && o.pickupDay!==s.day && lotForSale(o,s.day))) &&
      o.cond &&
      o.connected &&
      !o.abandoned &&
      !active.some((t) => t.mill === o.id),
  );
  producers.sort((a, b) => (a.lastTruck || 0) - (b.lastTruck || 0));
  for (const o of producers) {
    if(o.type==="granary"){
      const path=routes(s)(gate,o,delay);
      if(!path || path.length<2 || !routes(s)(o,gate)) continue;
      const buyer=launch(s,"freight",gate,o,path);
      Object.assign(buyer,{mill:o.id,grainBuyer:true,order:"incoming",quantity:lotForSale(o,s.day)});
      o.lastTruck=buyer.id;
      if(!--free) break;
      continue;
    }
    const order =
      o.outgoing && (!o.incoming || o.previousOrder === "incoming")
        ? "outgoing"
        : "incoming";
    const inbound = order === "incoming";
    const from = inbound ? gate : o,
      to = inbound ? o : gate;
    const path = routes(s)(from, to, delay);
    if (!path || path.length < 2) continue;
    const t = launch(s, "freight", from, to, path);
    Object.assign(t, {
      order,
      mill: o.id,
      quantity: o[order],
      loading: !inbound,
    });
    o[order] = 0;
    o.lastTruck = t.id;
    o.previousOrder = order;
    if (!--free) break;
  }
}
// One vacuum tanker per station. Prioritise backups over daily drain cleaning.
function tankerRounds(s) {
  const stamp = s.day*24+s.clock;
  for (const pump of s.objects) {
    if (pump.type!=="sewer" || !pump.capacity || pump.drainId==null ||
        stamp-(pump.lastDispatch ?? -Infinity)<4 ||
        s.trips?.some(t=>t.base===pump.id)) continue;
    const routine = pump.cleanedDay!==s.day && s.clock>=6 && s.clock<21;
    const stops = s.objects.filter(o=>o.marketId===pump.drainId && o.cond &&
      (o.backlog>=1 || o.pickupTank>=1 || (routine && o.effluent>0)) &&
      !s.trips?.some(t=>t.kind==="tanker" && t.to===o.id))
      .sort((a,b)=>(b.backlog||0)-(a.backlog||0) || (b.pickupTank||0)-(a.pickupTank||0) || (a.cleanedAt||0)-(b.cleanedAt||0));
    for (const site of stops) {
      const path=routes(s)(pump,site);
      if (!path || path.length<2 || !routes(s)(site,pump)) continue;
      const trip=launch(s,"tanker",pump,site,path);
      trip.emergency=site.backlog>=1;
      pump.lastDispatch=stamp;
      break;
    }
  }
}
export function schedule(s) {
  if (s.sewage) tankerRounds(s);
  if (s.economy) freight(s);
  if (s.pickups?.length) {
    serveBurials(s);
    dispatchHearses(s, routes(s), (base, home, path) =>
      launch(s, "hearse", base, home, path),
    );
  }
  const e = activeIncident(s);
  if (
    e &&
    !e.safe &&
    units[e.service] &&
    !assigned(s) &&
    (e.service !== "security" || s.clock >= (e.opens || 0) + 3)
  )
    dispatch(s, true);
  eveningTrips(s, () => routes(s), launch);
  if (s.clock < 6 || s.clock >= 21) return;
  if (!collectionEnabled(s)) {
    // Village street sweeping until municipal collection unlocks.
    if(s.sweptDay!==s.day){
      s.sweptDay=s.day;
      for(const b of s.objects) if(b.type==="bin" && b.street && b.waste){
        b.waste=0;
        b.collected=s.day;
      }
    }
    return;
  }
  let updated = s.collectionDay !== s.day;
  if (updated) {
    s.collectionDay = s.day;
    for (const o of s.objects) {
      if (depot(o)) o.processed = 0;
      if (o.units) {
        o.picked = 0;
        o.generated = 0;
      }
    }
  }

  for (const o of s.objects)
    if (o.units && o.population > (o.generated || 0)) {
      o.waste = (o.waste || 0) + o.population - (o.generated || 0);
      o.generated = o.population;
      updated = true;
    }
  if (updated) refreshWaste(s);
  const bases = s.objects
    .filter((o) => depot(o) && o.cond > 0)
    .sort(
      (a, b) => Number(a.type === "landfill") - Number(b.type === "landfill"),
    );
  for (const base of bases)
    if (!base.emptying && !s.trips?.some((t) => t.base === base.id)) {
      // Reserve half the shift for household pickups if bins are waiting.
      if (
        base.type === "recycling" &&
        base.processed >= base.capacity / 2 &&
        stop(s, base, base)
      )
        continue;
      if (!transfer(s, base)) stop(s, base, base);
    }
}
function arrive(s, t) {
  const base = lookup(s, t.base),
    target = lookup(s, t.to);
  if (!base || !target) {
    t.done = true;
    return;
  }
  if(t.grainBuyer && t.order==="incoming"){
    const path=routes(s)(target,base);
    if(path?.length>=2){
      t.quantity=collectGrain(s,target,t.quantity);
      if(t.quantity) target.pickupDay=s.day;
      t.order="outgoing";
      depart(t,target,base,path);
      t.queued=true;
      return;
    }
  }
  if (t.kind === "freight" || t.kind==="commuter") {
    t.done = true;
    return;
  }
  if (t.kind === "hearse") {
    if (t.returning) {
      inter(s, t, base);
      t.done = true;
      return;
    }
    const path = routes(s)(target, base);
    if (!base.cond || !path) {
      t.done = true;
      return;
    }
    t.returning = true;
    depart(t, target, base, path);
    return;
  }
  if (t.transfer) {
    const site = lookup(s, t.transfer);
    if (!site?.cond || !base.cond) {
      t.done = true;
      return;
    }
    if (t.returning) {
      // Commit on delivery so route cancellation cannot lose or duplicate waste.
      const kg = Math.min(t.bulk, site.stored, Math.max(0, available(base)));
      site.stored -= kg;
      base.processed = (base.processed || 0) + kg;
      base.recovered = (base.recovered || 0) + kg;
      if (!site.stored) site.emptying = false;
      t.done = true;
      refreshWaste(s);
      return;
    }
    t.bulk = Math.min(
      site.stored,
      Math.max(0, available(base)),
      s.objects.some((o) => (o.units || o.type === "bin") && o.waste > 0)
        ? Math.ceil(base.capacity / 2)
        : base.capacity,
    );
    const path = routes(s)(site, base);
    if (!path || !t.bulk) {
      t.done = true;
      return;
    }
    t.returning = true;
    depart(t, site, base, path);
    return;
  }
  if (t.returning) {
    if (t.kind==="tanker") {
      base.hauled=(base.hauled||0)+t.liters;
      base.rounds=(base.rounds||0)+1;
    }
    if (t.kind === "waste") {
      if (s.economy?.fees) levy(s, "waste", weight(t) * 0.1);
      base.processed = (base.processed || 0) + weight(t);
      if (base.type === "landfill")
        base.stored = (base.stored || 0) + weight(t);
      else base.recovered = (base.recovered || 0) + weight(t);
      refreshWaste(s);
    }
    t.done = true;
    return;
  }
  if (t.kind==="tanker") {
    t.liters=Math.min(3000,target.backlog||0);
    target.backlog=(target.backlog||0)-t.liters;
    t.tankLiters=Math.min(3000-t.liters,target.pickupTank||0);
    target.pickupTank=(target.pickupTank||0)-t.tankLiters;
    t.liters+=t.tankLiters;
    target.cleanedAt=s.day*24+s.clock;
    base.cleanedDay=s.day;
    sewage(s);
  } else if (t.kind === "waste") {
    const amount = Math.max(
      0,
      Math.min(
        target.waste || 0,
        Math.min(
          Math.round(100 * Math.sqrt(base.collectionScale || 1)),
          available(base),
        ) - weight(t),
      ),
    );
    target.waste -= amount;
    target.picked = (target.picked || 0) + amount;
    target.collected = s.day;
    t.cargo[target.id] = (t.cargo[target.id] || 0) + amount;
    refreshWaste(s);
    if (stop(s, base, target, t)) return;
  } else {
    const e = s.incident;
    if (e && e.day === t.event && e.target === target.id && !e.safe) {
      e.safe = true;
      e.response = units[t.kind] + " on scene";
      if (t.kind === "clinic")
        for (const u of target.units || [])
          for (const p of u.family || [])
            p.health = Math.min(100, p.health + 45);
    }
  }
  const path = routes(s)(target, base);
  if (path) {
    t.returning = true;
    depart(t, target, base, path);
  } else t.done = true;
}
export function serviceStep(s, seconds, signals) {
  if (!s.trips?.length || seconds <= 0) return false;
  let changed = false;
  const cars = Object.values(s.vehicles || {}).filter(
    (v) => v.status === "Arriving" || v.status === "Leaving",
  );
  const traffic = [
    ...cars,
    ...s.trips,
    ...(signals?.buses || []),
    ...(signals?.visitors || []),
  ];
  const freightTraffic = signals?.motorway?.length
    ? traffic.concat(signals.motorway)
    : traffic;
  for (const t of s.trips) {
    if (
      (t.kind === "icecream" && !dessertNight(s)) ||
      (t.kind === "patrol" && t.shift !== s.day)
    ) {
      t.done = true;
      changed = true;
      continue;
    }
    if (t.kind === "patrol" && !t.queued) {
      t.check = (t.check || 0) - seconds;
      if (t.check <= 0) {
        patrolPass(s, t, activePeople(s));
        t.check = 0.32;
      }
    }
  }
  const steps = Math.ceil(seconds * 24),
    dt = seconds / steps;
  for (let i = 0; i < steps; i++)
    for (const t of s.trips) {
      if (t.done) continue;
      const vehicles = freightTraffic;
      if (t.queued) {
        if (
          vehicles.some(
            (o) =>
              o !== t &&
              !o.done &&
              !o.queued &&
              dist(o, t) < 3.25 &&
              Math.abs((o.lift || 0) - (t.lift || 0)) < 1.1,
          )
        )
          continue;
        t.queued = false;
      }
      if (t.loading) {
        t.wait += dt;
        if (t.wait >= 2.6) {
          t.loading = false;
          t.wait = 0;
          changed = true;
        }
        continue;
      }
      const p = t.path[t.index];
      if (!p && t.kind === "freight" && t.order === "outgoing") {
        if(t.grainExport) finishExport(s,lookup(s,t.mill),t);
        t.done = true;
        changed = true;
        continue;
      }
      if (!p) {
        t.wait += dt;
        if (
          t.wait >=
          (t.returning
            ? 0.5
            : t.kind === "waste"
              ? 1.9
              : t.kind === "icecream"
                ? 5
                : 2.6)
        ) {
          arrive(s, t);
          changed = true;
        }
        continue;
      }
      const d = dist(t, p),
        angle = Math.atan2(p.x - t.x, p.z - t.z);
      const delta = Math.atan2(
        Math.sin(angle - t.angle),
        Math.cos(angle - t.angle),
      );
      const last = t.index === t.path.length - 1;
      const max = Math.min(
        t.kind === "commuter" ? 7*speedFactor(signals,t) : t.kind === "freight"
          ? (Math.abs(t.z - (signals?.h?.z ?? Infinity)) < 2.8 ? 7 : 4.8) *
              speedFactor(signals, t)
          : t.kind === "patrol" || t.kind === "icecream"
            ? 3.5 * speedFactor(signals, t)
            : t.kind === "waste" || t.kind === "tanker" || t.kind === "hearse"
              ? 4.2 * speedFactor(signals, t)
              : 7 *
                (lookup(s, t.base)?.funding ?? 1) *
                Math.sqrt(lookup(s, t.base)?.level || 1),
        p.slow && d < 1.5 ? 3 : 8,
        last ? Math.sqrt(d * 12) + 0.35 : 8,
      );
      if (reverseIfNeeded(t,dt,vehicles)) continue;
      const gap = Math.min(laneGap(t, vehicles, angle),
        signals ? stopGap(signals,t,Math.sin(angle),Math.cos(angle)) : Infinity);
      t.velocity = Math.min(max, t.velocity + dt * 4, Math.sqrt(12 * gap));
      const factor = Math.min(1, Math.min(gap, t.velocity * dt) / (d || 1));
      const next = {
        x: t.x + (p.x - t.x) * factor,
        z: t.z + (p.z - t.z) * factor,
      };
      next.angle = t.angle + Math.max(-dt * 5, Math.min(dt * 5, delta));
      rampPose(next, t.path[t.index - 1], p, d * (1 - factor), s.objects);
      if (obstructed(t, next, vehicles)) {
        t.velocity = 0;
        continue;
      }
      Object.assign(t, next);
      if (factor >= 1 || d < 0.01) t.index++;
    }
  if (changed) s.trips = s.trips.filter((t) => !t.done);
  return changed;
}

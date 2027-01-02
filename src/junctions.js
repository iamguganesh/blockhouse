import {expressPose} from "./express.js";
import { nearby } from "./nearby.js";
import { closureGap } from "./streetLife.js";
import { cover, watch, entryGap, reverseIfNeeded } from "./intersection.js";
import { mapVenues, visitVenues } from "./hospitality.js";
import { laneGap, obstructed } from "./spacing.js";
import { pathCrossings, stripes } from "./footways.js";
import { mapTolls, collectToll, firstGate } from "./tolls.js";
import { surfaces } from "./config.js";
import { crossing, speedFactor } from "./streets.js";
import {
  network,
  dist,
  parallelLane,
  ramp,
  rampTip,
  curved,
  atDistance,
  elevation,
} from "./roads.js";

// A crossing is a set of approaches, not every seam in a curved street.
export function junctionGraph(objects) {
  const h = objects.find((o) => o.highway),
    nodes = new Map(),
    roads = network(objects, undefined, true);
  for (const [r, list] of roads)
    for (const n of list)
      nodes.set(n, {
        x: n.x,
        z: n.z,
        h: r.highway,
        ring: r.ring,
        links: new Set(),
      });
  for (const [n, p] of nodes)
    for (const b of n.edges) {
      const q = nodes.get(b);
      if (p === q || dist(p, q) > 0.05) continue;
      if (q.h) p.h = true;
      if (q.ring) p.ring = true;
      for (const key of q.members || [b]) {
        nodes.set(key, p);
        (p.members ??= new Set([n])).add(key);
      }
    }
  for (const [n, p] of nodes)
    for (const b of n.edges) if (nodes.get(b) !== p) p.links.add(nodes.get(b));
  const all = [...new Set(nodes.values())],
    lights = [];
  for (const p of all) {
    if (p.h || p.ring || p.links.size < 3) continue;
    const arms = [];
    for (const q of p.links) {
      const a = Math.atan2(q.z - p.z, q.x - p.x);
      if (!arms.some((b) => Math.cos(b.a - a) > 0.96))
        arms.push({ a, main: p.h ? !!q.h : false });
    }
    if (arms.length < 3) continue;
    if (!p.h) {
      let axis = arms[0].a,
        best = 1;
      for (const a of arms)
        for (const b of arms)
          if (Math.cos(a.a - b.a) < best) {
            best = Math.cos(a.a - b.a);
            axis = a.a;
          }
      for (const a of arms) a.main = Math.abs(Math.cos(axis - a.a)) > 0.78;
    }
    if (lights.some((j) => dist(j, p) < 5)) continue;
    lights.push({ x: p.x, z: p.z, highway: !!p.h, arms, unsignalled:true });
  }
  for (const road of objects)
    if (
      road.type === "road" &&
      road.cond !== 0 &&
      !road.controlled && Number.isFinite(road.signal)
    ) {
      const j = crossing(road);
      const junction=lights.find(k=>!k.ped && dist(j,k)<2.5);
      if(junction){
        junction.unsignalled=false;
        junction.signalRoad=road;
      }else if (!lights.some((k) => dist(j, k) < 5)) lights.push(j);
    }
  for (const { road, along } of pathCrossings(objects)) {
    const j = crossing({ ...road, signal: along });
    if (!lights.some((k) => dist(j, k) < 5))
      lights.push({ ...j, road, automatic: true, unsignalled:true });
  }
  for (const j of lights) {
    // Probe just inside each approach. At a seam the opposite segment
    // shares the endpoint, but can have a different surface and width.
    const votes = new Map();
    for (const arm of j.arms) {
      const x = j.x + Math.cos(arm.a)*0.25, z = j.z + Math.sin(arm.a)*0.25;
      const street = objects.find(o => o.type === "road" && o.cond !== 0 &&
        Math.abs(Math.sin(o.a + arm.a)) < 0.08 &&
        Math.abs((x-o.x)*Math.sin(o.a)+(z-o.z)*Math.cos(o.a)) < 0.4 &&
        Math.abs((x-o.x)*Math.cos(o.a)-(z-o.z)*Math.sin(o.a)) <= o.len/2+0.01);
      arm.wide = !!street?.wide;
      if(street?.controlled) arm.ramp=true;
      const surface = street?.surface || "asphalt";
      votes.set(surface,(votes.get(surface)||0)+(arm.wide?2:1));
    }
    // Continue the dominant surface across the middle. Capacity breaks ties.
    j.surface = [...votes.keys()].sort((a,b) => votes.get(b)-votes.get(a) ||
      surfaces[b].capacity-surfaces[a].capacity || a.localeCompare(b))[0];
    j.wide = j.arms.some((a) => a.wide);
    j.stripes = stripes(j);
  }
  return { h, all, lights };
}
export function layout(objects) {
  const { h, all, lights } = junctionGraph(objects);
  const entries = [],
    ramps = new Map();
  for (const start of all) {
    if (
      !start.h ||
      !start.links.size ||
      ![...start.links].some((q) => !q.h && q.z > start.z)
    )
      continue;
    const queue = [start],
      prev = new Map([[start, null]]),
      ends = [];
    for (const p of queue) {
      if (p !== start && (p.h || p.links.size === 1)) {
        ends.push(p);
        continue;
      }
      for (const q of p.links)
        if (!prev.has(q) && !(p === start && (q.h || q.z <= start.z))) {
          prev.set(q, p);
          queue.push(q);
        }
    }
    if (!ends.length && queue.length > 1) ends.push(queue.at(-1));
    const routes = [];
    for (const end of ends.slice(0, 20)) {
      const line = [];
      for (let p = end; p; p = prev.get(p)) line.unshift({ x: p.x, z: p.z });
      const length = line.slice(1).reduce((n, p, i) => n + dist(p, line[i]), 0);
      if (length < 7 || (end.h && line.at(-2).z <= end.z)) continue;
      // A short stub off a crossing leaves the return stop line inside
      // the turning circle. Through visitors should choose a longer street.
      if (!end.h && prev.get(end).links.size >= 3 && dist(end,prev.get(end)) < 7)
        continue;
      const out = end.h ? end : start;
      const travel = end.h ? line : line.concat(line.slice(0, -1).reverse());
      while (travel.length > 3 && travel[1].z < h.z + 5.8) travel.splice(1, 1);
      while (travel.length > 3 && travel.at(-2).z < h.z + 5.8)
        travel.splice(-2, 1);
      if (travel[1].z < h.z + 5.8 || travel.at(-2).z < h.z + 5.8) continue;
      const path = parallelLane(travel);
      if (!end.h) {
        const i = (travel.length - 1) / 2,
          b = travel[i],
          a = travel[i - 1],
          angle = Math.atan2(b.z - a.z, b.x - a.x);
        const radius = Math.min(0.54, dist(a, b) * 0.45);
        const arc = Array.from({ length: 9 }, (_, j) => {
          const t = angle + Math.PI * (0.5 - j / 8);
          return {
            x: b.x - radius * Math.cos(angle) + radius * Math.cos(t),
            z: b.z - radius * Math.sin(angle) + radius * Math.sin(t),
          };
        });
        path.splice(i, 1, ...arc);
      }
      for (const side of [1, -1]) {
        const enterTip = rampTip(path[0], path[1], h.z, side);
        const leaveTip = rampTip(path.at(-1), path.at(-2), h.z, side);
        const local = curved([enterTip, ...path.slice(1,-1), leaveTip], 0.86);
        const enter = ramp(start.x, h.z, side, true, enterTip);
        const leave = ramp(out.x, h.z, side, false, leaveTip);
        ramps.set([start.x, side, 1].join(), enter);
        ramps.set([out.x, side, 0].join(), leave);
        const points = [...enter, ...local.slice(1, -1), ...leave];
        const len = distance(points);
        routes.push({
          side,
          points,
          len,
          // An immediate bend leaves no queue space between the two
          // slip lanes and the first turn. Reserve this throat at entry.
          tight: dist(enterTip,path[1]) < 5,
          entryLength: distance(enter),
          exitLength: distance(leave),
          exit: leave.at(-1).x,
          turn: end.h ? null : distance(enter) + distance(local) / 2,
        });
      }
    }
    if (routes.length) entries.push({ x: start.x, routes, index: 0 });
  }
  mapTolls(entries, objects);
  mapVenues(entries, objects);
  return {
    h,
    lights,
    entries,
    ramps: [...ramps.values()],
    streets: objects.filter(o=>["road","circle","bridge"].includes(o.type)),
    posts: objects.filter(o=>o.type==="trafficPost" || o.type==="trafficHQ"),
    bridges: objects.filter((o) => o.type === "bridge" || o.controlled),
    time: 0,
  };
}

const distance = (points) =>
  points.slice(1).reduce((n, p, i) => n + dist(p, points[i]), 0);
// Sample both the roadway and the path of its traffic from one spline.
// The far pair cross at different heights before spanning the carriageways.
export function phase(j, main) {
  return (j.main ?? true) !== main ? "red" : j.stage || "green";
}
// Detection must cover every lane that can be stopped by this signal.
const detectorWidth = j => j.highway ? 2.35 : j.wide ? 2.1 : 1.3;
export function control(j, cars, dt) {
  watch(j,cars,dt);
  j.main ??= true;
  j.stage ??= "green";
  j.elapsed = (j.elapsed || 0) + dt;
  if (j.ped) {
    if (j.stage === "green" && j.request && j.elapsed >= 3) {
      j.stage = "amber";
      j.elapsed = 0;
      j.request = false;
    } else if (j.stage === "amber" && j.elapsed >= 1.2) {
      j.stage = "red";
      j.elapsed = 0;
      j.request = false;
    } else if (j.stage === "red" && j.elapsed >= 4) {
      j.stage = "green";
      j.elapsed = 0;
    }
    return;
  }
  if (j.stage === "green" && j.request && j.elapsed >= 3) {
    j.stage = "amber";
    j.elapsed = 0;
    j.walkPhase = true;
    j.request = false;
    return;
  }
  if (j.walkPhase) {
    if (j.stage === "amber" && j.elapsed >= 1.2) {
      j.stage = "red";
      j.elapsed = 0;
      j.request = false;
    } else if (j.stage === "red" && j.elapsed >= 4) {
      j.stage = "green";
      j.elapsed = 0;
      j.walkPhase = false;
      j.main = !j.main;
    }
    return;
  }
  if (j.stage !== "green") {
    if (j.elapsed >= 0.85) {
      if (j.stage === "amber") j.stage = "red";
      else {
        j.main = !j.main;
        j.stage = "green";
      }
      j.elapsed = 0;
    }
    return;
  }

  let current = 0,
    opposite = 0;
  for (const p of cars) {
    if (p.queued || p.done || p.loading) continue;
    const x = j.x - p.x,
      z = j.z - p.z;
    if (Math.abs(x) > 14 || Math.abs(z) > 14 || p.lift > 1) continue;
    const dx = Math.sin(p.angle),
      dz = Math.cos(p.angle);
    if (x * dx + z * dz < 2 || Math.abs(x * dz - z * dx) > detectorWidth(j))
      continue;
    const arm = j.arms.find(
      (a) => dx * Math.cos(a.a) + dz * Math.sin(a.a) < -0.91,
    );
    if (!arm) continue;
    const urgent = j.officer?.type === "trafficHQ" && !p.returning &&
      ["clinic","security","firehouse"].includes(p.kind);
    const weight = urgent ? 9 : (p.v ?? p.velocity ?? 0) < 0.6 ? 2 : 1;
    if (arm.main === j.main) current += weight;
    else opposite += weight;
  }
  // Without installed lights, yield only to an actual conflicting approach.
  // Let an uncontested street proceed immediately. Alternate priority when busy.
  if(j.unsignalled){
    j.contested=!!(current && opposite);
    if(opposite && (!current || j.elapsed>=(j.officer?1.6:3))){
      j.main=!j.main;
      j.elapsed=0;
    }
    return;
  }
  if (
    opposite &&
    j.elapsed >= (!current ? 1.2 : j.officer
      ? Math.max(1.6, Math.min(7, 3 + current * 0.75 - opposite))
      : Math.max(2.5, Math.min(10, 4 + current - opposite * 0.8)))
  ) {
    j.stage = "amber";
    j.elapsed = 0;
  }
}
const lightIndex=new WeakMap();
const bounds=o=>({x:o.x,z:o.z,rx:18,rz:18});
export function stopGap(net, p, dx, dz) {
  let gap = closureGap(net.closure,p,dx,dz);
  let signals=lightIndex.get(net.lights);
  if(!signals) lightIndex.set(net.lights, signals=nearby(net.lights,bounds));
  for (const j of signals(p)) {
    const x = j.x - p.x,
      z = j.z - p.z,
      d = x * dx + z * dz;
    if (
      d < 2 ||
      d > 15 ||
      Math.abs(x * dz - z * dx) > detectorWidth(j)
    )
      continue;
    const arm = j.arms.find(
      (a) => dx * Math.cos(a.a) + dz * Math.sin(a.a) < -0.91,
    );
    if (!arm) continue;
    if ((j.unsignalled && !j.contested && !j.walkPhase && !j.ped) || phase(j, arm.main) === "green") {
      gap = Math.min(gap,entryGap(j,p,d,dx,dz));
      continue;
    }
    const left = d - (j.highway ? 5 : 3.45);
    if (left >= -0.05) gap = Math.min(gap, Math.max(0, left));
  }
  return gap;
}
export function spawn(h,count=144) {
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1,
      outer = i % 4 >= 2;
    return {
      id: i,
      lane: i % 4,
      side,
      outer,
      truck: outer && i % 5 === 0,
      x:
        h.x +
        side *
          (((Math.floor(i / 4) * (h.len * 4 / count) +
            (i % 4) * 2.1 +
            Math.sin(i * 17) * 1.4) %
            h.len) -
            h.len / 2),
      z: h.z + side * (outer ? 1.94 : 0.73),
      angle: (side * Math.PI) / 2,
      v: 6,
    };
  });
}
function move(c, dt, limit, gap) {
  const cap = Math.min(limit, Math.sqrt(12 * Math.max(0, gap)));
  c.v = Math.min(cap, c.v + dt * 4);
  return Math.min(Math.max(0, gap), c.v * dt);
}
// Reserve both lanes throughout a pass. A slow queue can be bypassed
// near an interchange if the target lane and the merge will stay clear.
function passingLanes(h, entries, lanes, cars, freight, dt) {
  const slow = lanes.map(lane=>lane.filter(c=>c.v<4));
  for (const car of cars) {
    if (car.route) continue;
    // Keep heavy vehicles in their normal lane unless an actual
    // obstruction has brought them to a sustained stop.
    if (car.truck && !car.shift && !car.passing && !(car.held>2)) continue;
    const direction = car.side;
    if (!car.shift) {
      if (Math.abs(car.x-h.x)>h.len/2-24) continue;
      const near = entries.some(e=>Math.abs(e.x-car.x)<30);
      const target = car.lane ^ 2;
      const blocked = o => {
        const ahead = (o.x-car.x)*direction;
        return ahead>0 && ahead<16 && (o.v ?? o.velocity ?? 0)<4;
      };
      const queued = slow[car.lane].some(blocked) ||
        (car.lane===3 && freight.some(o=>Math.abs(o.z-car.z)<1 && blocked(o)));
      if (!queued) {
        if (near || (!car.outer && !car.passing) || (car.outer && car.truck)) continue;
        if (car.outer && !lanes[car.lane].some(o => {
          const ahead = (o.x-car.x)*direction;
          return o.truck && ahead>4 && ahead<12;
        })) continue;
      }
      // Never move out in front of an entering driver. Returning to
      // the slow lane also requires room past the truck being overtaken.
      if (!car.outer && (entries.some(e=>Math.abs(e.x+13*direction-car.x)<14) ||
          lanes[target].some(o=>(o.truck || blocked(o)) &&
            (o.x-car.x)*direction>0 && (o.x-car.x)*direction<15))) continue;
      const clear = o => {
        const d = (o.x-car.x)*direction;
        const future = d + ((o.v ?? o.velocity ?? 0)-car.v)*1.1;
        const extra = car.truck ? 1.5 : 0;
        return (d>6+extra && future>4+extra) ||
          (d< -9-extra && future< -5-extra);
      };
      if (!lanes[target].every(clear) ||
          (target===3 && freight.some(o=>Math.abs(o.z-h.z-1.94)<1 && !clear(o)))) continue;
      car.shift = { target, elapsed: 0 };
    }
    const shift = car.shift;
    shift.elapsed += dt;
    const t = Math.min(1, shift.elapsed / 1.1);
    const across = car.outer ? -1.21 : 1.21;
    car.z = h.z + direction * ((car.outer ? 1.94 : 0.73) + across * t * t * (3 - 2 * t));
    car.angle = direction * Math.PI / 2 -
      Math.atan2(across * 6 * t * (1 - t), 1.1 * Math.max(4, car.v));
    lanes[shift.target].push(car);
    if (t === 1) {
      lanes[car.lane].splice(lanes[car.lane].indexOf(car), 1);
      car.lane = shift.target;
      car.outer = car.lane >= 2;
      car.passing = !car.outer;
      car.shift = null;
    }
  }
}

export function step(net, cars, seconds, others = [], state) {
  const { h, entries } = net;
  if (!h || !seconds) return;
  cover(net.lights,net.posts || [],net.streets);
  const count = Math.ceil(seconds * 20),
    dt = seconds / count;
  const lanes = [[], [], [], []];
  const freight = others.filter((o) => (o.kind === "freight" || o.from===h.id || o.to===h.id) && !o.queued && o.kind);
  for (let i = 0; i < count; i++) {
    net.time += dt;
    for (const lane of lanes) lane.length = 0;
    for (const c of cars) if (!c.route) lanes[c.lane].push(c);
    passingLanes(h, entries, lanes, cars, freight, dt);
    const local = cars.filter((c) => c.route).concat(others);
    const around=net.lights.length>=12 ? nearby(local,bounds) : ()=>local;
    for (const j of net.lights) control(j, around(j), dt);
    // Open a gap in a dense outer lane after a sustained wait. Pace the
    // approaching driver upstream so the ramp can clear without a red light.
    const waiting = local.filter(o => o.route && o.mergeWait > 3);
    for (const lane of lanes) {
      lane.sort((a, b) => (a.x - b.x) * a.side);
      for (let j = 0; j < lane.length; j++) {
        const c = lane[j],
          leader = lane[(j + 1) % lane.length];
        if (c.shift && lanes[c.shift.target] === lane) continue;
        let gap = (leader.x - c.x) * c.side;
        // Only the front driver wraps. After a street rebuild several
        // drivers can share an x coordinate. At a tie the front one must
        // still see open road, even when it is the last car in the lane.
        if (j === lane.length - 1) gap += h.len;
        gap -= 2.35 + (leader.truck ? 0.6 : 0) + (c.truck ? 0.6 : 0);
        if (c.shift) {
          for (const o of lanes[c.shift.target]) {
            const ahead = (o.x - c.x) * c.side;
            if (o !== c && ahead > 0)
              gap = Math.min(gap, ahead - (o.truck ? 2.95 : 2.35) - (c.truck ? 0.6 : 0));
          }
        }
        if (c.lane === 3 || c.shift?.target === 3)
          for (const truck of freight) {
            if (Math.abs(truck.z - c.z) < 1.04 && truck.x > c.x)
              gap = Math.min(gap, truck.x - c.x - (c.truck ? 3.75 : 3.15));
          }
        // No stop line on the motorway. Only the joining vehicle must yield.
        const courtesy = c.outer && waiting.some(o => {
          const ahead = (o.route.exit - c.x) * c.side;
          return o.lane === c.lane && ahead > 9 && ahead < 31;
        });
        // Ease off before reaching a slower platoon, retaining the
        // hard following-distance limit for unexpected braking.
        const beforeSpeed = c.v;
        let limit = courtesy ? 4.5 : c.truck ? 6.5 : c.outer ? 7 : 10;
        if (leader!==c && leader.v<limit && gap<14)
          limit=Math.min(limit,leader.v+Math.max(0,gap-1)*0.65);
        const travel = move(c, dt, limit, gap);
        c.held = c.v<1 ? (c.held||0)+dt : 0;
        c.braking = c.v < beforeSpeed-0.01 || c.v < 1;
        if (c.outer && !c.truck && !c.shift) {
          const entry = entries.find((e) => {
            const d = (e.x - c.x) * c.side - 13;
            return d >= 0 && d < travel && (!e.next || net.time >= e.next);
          });
          // Give articulated loads room to complete the turn before admitting another visitor.
          if (
            entry &&
            !freight.some(
              (t) => Math.abs(t.x - entry.x) < 13 && Math.abs(t.z - h.z) < 10,
            ) &&
            !cars.some((o) => o.entry === entry && o.s < 20) &&
            // Through traffic stays on the motorway when the local feeder
            // is already queuing. Let existing drivers finish their trips.
            (!local.some(o => o.entry === entry && o.v < 0.2 && o.s < 40) &&
            local.filter(o => o.entry === entry).length < 3)
          ) {
            const choices = entry.routes.filter((r) => r.side === c.side);
            // Prefer a free route over one containing a stopped queue.
            // Rotate equivalent choices to distribute new arrivals.
            const load = r => local.reduce((sum,o)=>sum+
              (o.route===r ? (o.v<1 ? 5 : 1) : 0),
              net.closure && r.points.some(p=>dist(p,net.closure)<2.5) ? 1000 : 0);
            let choice = choices[entry.index % choices.length];
            for (const option of choices)
              if (load(option)<load(choice)) choice=option;
            if (choice.tight && local.some(o => (o.entry === entry && o.route.len-o.s > o.route.exitLength-4) ||
                (o.route?.exit === choice.exit && o.route.len-o.s > o.route.exitLength-4 && o.route.len-o.s < o.route.exitLength+6))) {
              // Stay on the through lane, leaving the junction free to drain.
              c.x += c.side * travel;
              continue;
            }
            entry.index++;
            c.braking = false;
            c.route = choice;
            c.mergeWait = 0;
            c.paid = false;
            c.booked = c.dined = false;
            c.entry = entry;
            c.s = 0;
            c.x = c.route.points[0].x;
            c.merging = false;
            // More drivers stay on the highway as the visitor fee increases.
            const rate = firstGate(c.route)?.road.toll.rate || 0;
            entry.next = net.time + (net.interval ?? 4) + rate * 0.85;
            continue;
          }
        }
        c.x += c.side * travel;
        if ((c.x - h.x) * c.side > h.len / 2) c.x -= c.side * h.len;
      }
    }
    for (const c of cars) {
      if (!c.route) continue;
      if (reverseIfNeeded(c,dt,local)) continue;
      const r = c.route,
        dx = Math.sin(c.angle),
        dz = Math.cos(c.angle);
      const remaining = r.len - c.s;
      let gap = c.lift > 1 ? Infinity : stopGap(net, c, dx, dz);
      // A long truck swings across the lane boundary as its rear leaves
      // the ramp. Let it straighten before the outbound car reaches the fork.
      const toFork = remaining - r.exitLength;
      if (toFork > 3.6 && toFork < 11 && freight.length) {
        const throat = atDistance(r.points, r.len-r.exitLength);
        if (freight.some(t => t.onRamp && (t.order === "incoming" || t.from===h.id) && dist(t,throat)<7))
          gap = Math.min(gap,toFork-3.6);
      }
      if (!c.merging && remaining <= 7.25) {
        const eta = remaining / 7;
        // Project the adjacent lane forward, wait off the motorway for a slot.
        if (
          lanes[c.lane].some(
            (o) =>
              Math.abs(o.x + c.side * eta * o.v - r.exit) <
              (o.truck ? 5.1 : 4.45),
          ) ||
          cars.some((o) => o !== c && o.merging && o.route?.exit === r.exit)
        ) {
          c.mergeWait = (c.mergeWait || 0) + dt;
          c.v = 0;
          continue;
        }
        c.mergeWait = 0;
        c.merging = true;
      }
      gap = Math.min(gap, laneGap(c, local));
      const slow = r.turn && Math.abs(c.s - r.turn) < 1.7;
      const before = c.s;
      c.s += c.merging
        ? 7 * dt
        : move(c, dt, slow ? 1.25 : 4.2 * speedFactor(net, c), gap);
      const candidate = atDistance(r.points, c.s);
      expressPose(net,c,candidate,local,dt);
      candidate.lift =
        candidate.rise || elevation(net.bridges, candidate, candidate.angle);
      if (!c.merging && obstructed(c, candidate, local)) {
        c.s = before;
        c.v = 0;
        continue;
      }
      if (state) collectToll(state, c, before);
      if (state) visitVenues(state, c, before);
      Object.assign(c, candidate);
      c.onRamp = c.s < r.entryLength || r.len - c.s < r.exitLength;
      if (c.s >= r.len) {
        c.route = null;
        c.entry = null;
        c.angle = (c.side * Math.PI) / 2;
        c.v = 7;
        c.merging = false;
        c.lift = c.slope = 0;
        c.onRamp = false;
      }
    }
  }
}

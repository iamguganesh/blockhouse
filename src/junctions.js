import { laneGap, obstructed } from "./spacing.js";
import { pathCrossings, stripes } from "./footways.js";
import { mapTolls, collectToll, firstGate } from "./tolls.js";
import { crossing, speedFactor } from "./streets.js";
import { network, dist, lane, curved, atDistance, elevation } from "./roads.js";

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
    lights.push({ x: p.x, z: p.z, highway: !!p.h, arms });
  }
  for (const road of objects)
    if (
      road.type === "road" &&
      road.cond !== 0 &&
      Number.isFinite(road.signal)
    ) {
      const j = crossing(road);
      if (!lights.some((k) => dist(j, k) < 5)) lights.push(j);
    }
  for (const { road, along } of pathCrossings(objects)) {
    const j = crossing({ ...road, signal: along });
    if (!lights.some((k) => dist(j, k) < 5))
      lights.push({ ...j, road, automatic: true });
  }
  for (const j of lights) {
    for (const arm of j.arms)
      arm.wide = objects.some(
        (o) =>
          o.wide &&
          Math.abs(Math.sin(o.a + arm.a)) < 0.08 &&
          Math.abs((j.x - o.x) * Math.sin(o.a) + (j.z - o.z) * Math.cos(o.a)) <
            0.4 &&
          Math.abs((j.x - o.x) * Math.cos(o.a) - (j.z - o.z) * Math.sin(o.a)) <
            o.len / 2 + 1,
      );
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
      const out = end.h ? end : start;
      const travel = end.h ? line : line.concat(line.slice(0, -1).reverse());
      while (travel.length > 3 && travel[1].z < h.z + 5.8) travel.splice(1, 1);
      while (travel.length > 3 && travel.at(-2).z < h.z + 5.8)
        travel.splice(-2, 1);
      if (travel[1].z < h.z + 5.8 || travel.at(-2).z < h.z + 5.8) continue;
      const path = lane(travel, 0.54);
      // Keep parallel lanes separated right through a bend.
      for (let i = 1; i < path.length - 1; i++) {
        const a = travel[i - 1],
          b = travel[i],
          c = travel[i + 1];
        const dot =
          ((b.x - a.x) * (c.x - b.x) + (b.z - a.z) * (c.z - b.z)) /
          (dist(a, b) * dist(b, c));
        const scale = 1 / Math.sqrt(Math.max(0.4, (1 + dot) / 2));
        path[i] = {
          x: b.x + (path[i].x - b.x) * scale,
          z: b.z + (path[i].z - b.z) * scale,
        };
      }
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
      for (const [i, k] of [
        [0, 1],
        [path.length - 1, path.length - 2],
      ]) {
        const a = path[i],
          b = path[k];
        a.x += ((b.x - a.x) * (h.z + 5.6 - a.z)) / (b.z - a.z);
        a.z = h.z + 5.6;
      }
      const local = curved(path, 0.86);
      for (const side of [1, -1]) {
        const enter = ramp(start.x, h.z, side, true, path[0]);
        const leave = ramp(out.x, h.z, side, false, path.at(-1));
        ramps.set([start.x, side, 1].join(), enter);
        ramps.set([out.x, side, 0].join(), leave);
        const points = [...enter, ...local.slice(1, -1), ...leave];
        const len = distance(points);
        routes.push({
          side,
          points,
          len,
          exit: leave.at(-1).x,
          turn: end.h ? null : distance(enter) + distance(local) / 2,
        });
      }
    }
    if (routes.length) entries.push({ x: start.x, routes, index: 0 });
  }
  mapTolls(entries, objects);
  return {
    h,
    lights,
    entries,
    ramps: [...ramps.values()],
    bridges: objects.filter((o) => o.type === "bridge"),
    time: 0,
  };
}

const distance = (points) =>
  points.slice(1).reduce((n, p, i) => n + dist(p, points[i]), 0);
// Sample both the roadway and the path of its traffic from one spline.
// The far pair cross at different heights before spanning the carriageways.
function ramp(x, z, side, inbound, tip) {
  const sign = inbound ? -1 : 1;
  const dx = tip.x - x;
  const high = inbound ? 4.65 : 2.25;
  const controls =
    side === 1
      ? [
          [sign * 13, 1.94, 0],
          [sign * 9, 2.55, 0],
          [sign * 4, 3.05, 0],
          [dx + sign * 0.85, 3.72, 0],
          [dx, 5.6, 0],
        ]
      : [
          [-sign * 13, -1.94, 0],
          [-sign * 10, -3.1, 0.32],
          [-sign * 6, -5.3, high * 0.65],
          [-sign * 2, -5.8, high],
          [sign * 0.58, -3.3, high],
          [sign * 0.58, 0, 2.45],
          [dx, 2.6, 1.55],
          [dx, 5.6, 0],
        ];
  const result = [];
  for (let i = 0; i < controls.length - 1; i++) {
    const a = controls[i - 1] || controls[i],
      b = controls[i],
      c = controls[i + 1],
      d = controls[i + 2] || c;
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      const [u, v, lift] = b.map(
        (f, j) =>
          f +
          0.5 *
            t *
            (c[j] -
              a[j] +
              t *
                (2 * a[j] -
                  5 * f +
                  4 * c[j] -
                  d[j] +
                  t * (3 * f - 3 * c[j] + d[j] - a[j]))),
      );
      result.push({ x: x + u, z: z + v, lift: Math.max(0, lift) });
    }
  }
  result.push({ ...tip, lift: 0 });
  return inbound ? result : result.reverse();
}
export function phase(j, main) {
  return (j.main ?? true) !== main ? "red" : j.stage || "green";
}
export function control(j, cars, dt) {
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
    const x = j.x - p.x,
      z = j.z - p.z;
    if (Math.abs(x) > 14 || Math.abs(z) > 14 || p.lift > 1) continue;
    const dx = Math.sin(p.angle),
      dz = Math.cos(p.angle);
    if (x * dx + z * dz < 3 || Math.abs(x * dz - z * dx) > (j.wide ? 2.1 : 1.2))
      continue;
    const arm = j.arms.find(
      (a) => dx * Math.cos(a.a) + dz * Math.sin(a.a) < -0.91,
    );
    if (!arm) continue;
    const weight = (p.v ?? p.velocity ?? 0) < 0.6 ? 2 : 1;
    if (arm.main === j.main) current += weight;
    else opposite += weight;
  }
  if (
    opposite &&
    j.elapsed >= Math.max(2.5, Math.min(10, 4 + current - opposite * 0.8))
  ) {
    j.stage = "amber";
    j.elapsed = 0;
  }
}
export function stopGap(net, p, dx, dz) {
  let gap = Infinity;
  for (const j of net.lights) {
    const x = j.x - p.x,
      z = j.z - p.z,
      d = x * dx + z * dz;
    if (
      d < 2 ||
      d > 15 ||
      Math.abs(x * dz - z * dx) > (j.highway ? 2.35 : j.wide ? 2.1 : 1.3)
    )
      continue;
    const arm = j.arms.find(
      (a) => dx * Math.cos(a.a) + dz * Math.sin(a.a) < -0.91,
    );
    if (!arm || phase(j, arm.main) === "green") continue;
    const left = d - (j.highway ? 5 : 3.45);
    if (left >= -0.05) gap = Math.min(gap, Math.max(0, left));
  }
  return gap;
}
export function spawn(h) {
  return Array.from({ length: 144 }, (_, i) => {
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
          (((Math.floor(i / 4) * (h.len / 36) +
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
export function step(net, cars, seconds, others = [], state) {
  const { h, entries } = net;
  if (!h || !seconds) return;
  const count = Math.ceil(seconds * 20),
    dt = seconds / count;
  const lanes = [[], [], [], []];
  for (let i = 0; i < count; i++) {
    net.time += dt;
    for (const lane of lanes) lane.length = 0;
    for (const c of cars) if (!c.route) lanes[c.lane].push(c);
    const local = cars.filter((c) => c.route).concat(others);
    for (const j of net.lights) control(j, local, dt);
    for (const lane of lanes) {
      lane.sort((a, b) => (a.x - b.x) * a.side);
      for (let j = 0; j < lane.length; j++) {
        const c = lane[j],
          leader = lane[(j + 1) % lane.length];
        let gap = (leader.x - c.x) * c.side;
        if (gap < 0 || c === leader) gap += h.len;
        gap -= 2.35 + (leader.truck ? 0.6 : 0) + (c.truck ? 0.6 : 0);
        // No stop line on the motorway. Only the joining vehicle must yield.
        const travel = move(c, dt, c.outer ? 7 : 10, gap);
        if (c.outer && !c.truck) {
          const entry = entries.find((e) => {
            const d = (e.x - c.x) * c.side - 13;
            return d >= 0 && d < travel && (!e.next || net.time >= e.next);
          });
          if (entry && !cars.some((o) => o.entry === entry && o.s < 20)) {
            const choices = entry.routes.filter((r) => r.side === c.side);
            c.route = choices[entry.index++ % choices.length];
            c.paid = false;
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
      const r = c.route,
        dx = Math.sin(c.angle),
        dz = Math.cos(c.angle);
      const remaining = r.len - c.s;
      let gap = c.lift > 1 ? Infinity : stopGap(net, c, dx, dz);
      if (!c.merging && remaining <= 7.25) {
        const eta = remaining / 7;
        // Project the adjacent lane forward, wait off the motorway for a slot.
        if (
          lanes[c.lane].some(
            (o) =>
              Math.abs(o.x + c.side * eta * 7 - r.exit) <
              (o.truck ? 5.1 : 4.45),
          ) ||
          cars.some((o) => o !== c && o.merging && o.route?.exit === r.exit)
        )
          continue;
        c.merging = true;
      }
      gap = Math.min(gap, laneGap(c, local));
      for (const j of net.lights) {
        const range = dist(c, j);
        if (
          range < 3.3 ||
          range > 8 ||
          (j.x - c.x) * dx + (j.z - c.z) * dz <= 0
        )
          continue;
        if (
          local.some(
            (o) =>
              o !== c &&
              dist(o, j) < 3.3 &&
              Math.abs((o.lift || 0) - (c.lift || 0)) < 1,
          )
        )
          gap = Math.min(gap, range - 3.38);
      }
      const slow = r.turn && Math.abs(c.s - r.turn) < 1.7;
      const before = c.s;
      c.s += c.merging
        ? 7 * dt
        : move(c, dt, slow ? 1.25 : 4.2 * speedFactor(net, c), gap);
      const candidate = atDistance(r.points, c.s);
      if (!c.merging && obstructed(c, candidate, local)) {
        c.s = before;
        c.v = 0;
        continue;
      }
      if (state) collectToll(state, c, before);
      Object.assign(c, candidate);
      c.lift = c.rise || elevation(net.bridges, c, c.angle);
      if (c.s >= r.len) {
        c.route = null;
        c.entry = null;
        c.angle = (c.side * Math.PI) / 2;
        c.v = 7;
        c.merging = false;
        c.lift = 0;
      }
    }
  }
}

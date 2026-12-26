import { network, dist, lane, curved, atDistance, elevation } from "./roads.js";

// A crossing is a set of approaches, not every seam in a curved street.
export function layout(objects) {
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
    if (p.ring || p.links.size < 3) continue;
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
  const entries = [];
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
      const first = { x: start.x - 4, z: h.z + 1.94 },
        out = end.h ? end : start;
      const last = { x: out.x + 4, z: h.z + 1.94 };
      const travel = end.h ? line : line.concat(line.slice(0, -1).reverse());
      while (travel.length > 3 && travel[1].z < first.z + 0.3)
        travel.splice(1, 1);
      while (travel.length > 3 && travel.at(-2).z < first.z + 0.3)
        travel.splice(-2, 1);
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
      // Intersect the street lanes with the outer carriageway before rounding.
      for (const [i, j] of [
        [0, 1],
        [path.length - 1, path.length - 2],
      ]) {
        const p = path[i],
          q = path[j];
        if (q.z <= first.z) continue;
        p.x += ((q.x - p.x) * (first.z - p.z)) / (q.z - p.z);
        p.z = first.z;
      }
      const points = curved([first, ...path, last]);
      const len = points
        .slice(1)
        .reduce((n, p, i) => n + dist(p, points[i]), 0);
      routes.push({ points, len, exit: last.x, turn: end.h ? null : len / 2 });
    }
    if (routes.length) entries.push({ x: start.x - 4, routes, index: 0 });
  }
  return {
    h,
    lights,
    entries,
    bridges: objects.filter((o) => o.type === "bridge"),
    time: 0,
  };
}

export function phase(time, main) {
  const t = time % 14;
  return main
    ? t < 7
      ? "green"
      : t < 8
        ? "amber"
        : "red"
    : t < 9
      ? "red"
      : t < 12
        ? "green"
        : t < 13
          ? "amber"
          : "red";
}
export function stopGap(net, p, dx, dz) {
  let gap = Infinity;
  for (const j of net.lights) {
    const x = j.x - p.x,
      z = j.z - p.z,
      d = x * dx + z * dz;
    if (d < 2 || d > 15 || Math.abs(x * dz - z * dx) > (j.highway ? 2.35 : 1.3))
      continue;
    const arm = j.arms.find(
      (a) => dx * Math.cos(a.a) + dz * Math.sin(a.a) < -0.91,
    );
    if (!arm || phase(net.time, arm.main) === "green") continue;
    const left = d - (j.highway ? 5 : 3.45);
    if (left >= -0.05) gap = Math.min(gap, Math.max(0, left));
  }
  return gap;
}
export function spawn(h) {
  return Array.from({ length: 72 }, (_, i) => {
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
          (((Math.floor(i / 4) * (h.len / 18) +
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
export function step(net, cars, seconds, others = []) {
  const { h, entries } = net;
  if (!h || !seconds) return;
  const count = Math.ceil(seconds * 20),
    dt = seconds / count;
  const lanes = [[], [], [], []];
  for (let i = 0; i < count; i++) {
    net.time += dt;
    for (const lane of lanes) lane.length = 0;
    for (const c of cars) if (!c.route) lanes[c.lane].push(c);
    const visitors = cars.filter((c) => c.route);
    for (const lane of lanes) {
      lane.sort((a, b) => (a.x - b.x) * a.side);
      for (let j = 0; j < lane.length; j++) {
        const c = lane[j],
          leader = lane[(j + 1) % lane.length];
        let gap = (leader.x - c.x) * c.side;
        if (gap <= 0) gap += h.len;
        gap -= 2.35 + (leader.truck ? 0.6 : 0) + (c.truck ? 0.6 : 0);
        gap = Math.min(gap, stopGap(net, c, c.side, 0));
        for (const o of others)
          if (Math.abs(o.z - c.z) < 0.8 && (o.x - c.x) * c.side > 0)
            gap = Math.min(gap, Math.abs(o.x - c.x) - 2.4);
        if (c.lane === 3)
          for (const o of visitors)
            if (Math.abs(o.z - c.z) < 0.85 && o.x > c.x)
              gap = Math.min(gap, o.x - c.x - (c.truck ? 3 : 2.3));
        const travel = move(c, dt, c.outer ? 7 : 10, gap);
        if (c.lane === 3 && !c.truck) {
          const entry = entries.find(
            (e) =>
              e.x >= c.x &&
              e.x < c.x + travel &&
              (!e.next || net.time >= e.next),
          );
          if (
            entry &&
            !cars.some(
              (o) =>
                o.entry === entry ||
                (o.route &&
                  o.route.exit === entry.x + 8 &&
                  o.route.len - o.s < 11),
            )
          ) {
            c.entry = entry;
            c.route = entry.routes[entry.index++ % entry.routes.length];
            c.s = 0;
            c.x = entry.x;
            entry.next = net.time + 6;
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
      let gap = stopGap(net, c, dx, dz);
      const merging = r.len - c.s < 4;
      if (
        merging &&
        Math.abs(c.z - h.z) > 2.82 &&
        lanes[3].some(
          (o) => o.x > r.exit - 8 && o.x < r.exit + (o.truck ? 3.3 : 2.7),
        )
      )
        gap = 0;
      for (const o of [...others, ...cars]) {
        if (
          c === o ||
          (o.lane != null && !o.route) ||
          Math.abs((o.lift || 0) - (c.lift || 0)) > 1
        )
          continue;
        const x = o.x - c.x,
          z = o.z - c.z;
        if (
          Math.cos(o.angle - c.angle) < -0.65 ||
          (c.s < 4 && o.route && o.route.len - o.s < 4)
        )
          continue;
        if (Math.abs(x * dz - z * dx) < 0.86 && x * dx + z * dz > 0)
          gap = Math.min(gap, x * dx + z * dz - 2.3);
      }
      const slow = r.turn && Math.abs(c.s - r.turn) < 1.7;
      c.s += move(c, dt, slow ? 1.25 : 4.2, gap);
      Object.assign(c, atDistance(r.points, c.s));
      c.lift = elevation(net.bridges, c, c.angle);
      if (c.s >= r.len) {
        c.route = null;
        c.entry = null;
        c.angle = Math.PI / 2;
        c.lift = 0;
      }
    }
  }
}

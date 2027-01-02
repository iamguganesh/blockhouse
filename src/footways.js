import { nearby } from "./nearby.js";
// Project onto the actual pavement edge in street coordinates.
export function curbSnap(objects, point, radius = 1.45) {
  let best = point,
    closest = radius;
  for (const r of objects) {
    if (!["road", "path"].includes(r.type) || r.highway || r.controlled || r.cond === 0)
      continue;
    const c = Math.cos(r.a),
      s = Math.sin(r.a);
    const t = Math.max(
      -r.len / 2,
      Math.min(r.len / 2, (point.x - r.x) * c - (point.z - r.z) * s),
    );
    const offset = r.wide ? 2.48 : 1.38;
    for (const k of r.type === "road" ? [-offset, offset] : [0]) {
      const x = r.x + c * t + s * k,
        z = r.z - s * t + c * k,
        d = Math.hypot(x - point.x, z - point.z);
      if (d < closest) {
        best = { x, z };
        closest = d;
      }
    }
  }
  return best;
}

// Crossings are derived features, so removing a footpath removes its zebra crossing.
export function pathCrossings(objects) {
  const paths = objects.filter((o) => o.type === "path" && o.cond !== 0);
  const result = [];
  for (const road of objects) {
    if (road.type !== "road" || road.highway || road.controlled || road.cond === 0) continue;
    const c = Math.cos(road.a),
      s = Math.sin(road.a);
    for (const path of paths) {
      const sin = Math.sin(path.a - road.a);
      if (Math.abs(sin) < 0.55) continue;
      const dx = path.x - road.x,
        dz = path.z - road.z;
      const u = (dx * s + dz * c) / sin;
      if (Math.abs(u) > path.len / 2 + 0.001) continue;
      const along = dx * c - dz * s + u * Math.cos(path.a - road.a);
      if (
        Math.abs(along) > road.len / 2 - 1 ||
        (road.toll && Math.abs(along - road.toll.offset) < 3)
      )
        continue;
      result.push({ road, along });
    }
  }
  return result;
}

export function stripes(j) {
  if (j.ped) return [{ x: j.x, z: j.z, a: -j.road.a, wide: j.road.wide }];
  return j.arms.filter(arm=>!arm.ramp).map(({ a, wide }) => {
    const crossWide = j.arms.some(
      (arm) => arm.wide && Math.abs(Math.sin(arm.a - a)) > 0.5,
    );
    const offset = crossWide ? 2.89 : 1.81;
    return {
      x: j.x + Math.cos(a) * offset,
      z: j.z + Math.sin(a) * offset,
      a,
      wide,
    };
  });
}

export function waitForCrossing(p, lights) {
  if (!p.path?.length) return false;
  for (const j of lights) {
    if (Math.hypot(p.x - j.x, p.z - j.z) > 5) continue;
    for (const band of j.stripes ?? stripes(j)) {
      const c = Math.cos(band.a),
        s = Math.sin(band.a);
      const side = (q) => (q.z - band.z) * c - (q.x - band.x) * s;
      const along = (q) => (q.x - band.x) * c + (q.z - band.z) * s;
      const start = side(p),
        next = p.path.at(-1),
        lane = band.wide ? 2.2 : 1.1;
      if (
        Math.abs(start) < lane - 0.23 ||
        Math.abs(start) > lane + 0.9 ||
        Math.abs(along(next)) > 0.83 ||
        Math.abs(side(next)) >= Math.abs(start)
      )
        continue;
      let crossing = false;
      for (
        let i = p.path.length - 1;
        i >= Math.max(0, p.path.length - 10);
        i--
      ) {
        const q = p.path[i];
        if (Math.abs(along(q)) > 1) break;
        if (side(q) * Math.sign(start) < 0.55) {
          crossing = true;
          break;
        }
      }
      if (!crossing) continue;
      if (
        j.stage === "red" &&
        (j.ped || j.walkPhase) &&
        j.elapsed < (band.wide ? 1.25 : 2.2)
      )
        return false;
      j.request = true;
      return true;
    }
  }
  return false;
}

// Classify points once per route search. Road interiors override overlapping
// paths except at a marked crossing. A grass fallback keeps remote lots usable.
export function walkingCost(lanes, bands) {
  const segments = lanes.map((o) => ({
    o,
    c: Math.cos(o.a),
    s: Math.sin(o.a),
    half: o.len / 2,
  }));
  const stripes = bands.map((b) => ({
    ...b,
    c: Math.cos(b.a),
    s: Math.sin(b.a),
  }));
  const streets = nearby(segments, ({ o, c, s, half }) => ({
    x: o.x,
    z: o.z,
    rx: Math.abs(c) * (half + 0.04) + 2.85,
    rz: Math.abs(s) * (half + 0.04) + 2.85,
  }));
  const crossings = nearby(stripes, (b) => ({
    x: b.x,
    z: b.z,
    rx: 3.25,
    rz: 3.25,
  }));
  return (p) => {
    let cost = 0.9,
      traffic = false;
    for (const { o, c, s, half } of streets(p)) {
      const x = p.x - o.x,
        z = p.z - o.z;
      if (Math.abs(x * c - z * s) > half + 0.04) continue;
      const side = Math.abs(x * s + z * c);
      if (o.type === "path") {
        if (side <= 0.47) cost = 0.45;
        continue;
      }
      if(o.controlled) continue;
      const edge = o.highway ? 2.8 : o.wide ? 2.76 : 1.66;
      if (side > edge + 0.04) continue;
      if (o.highway) return 15;
      if (side <= edge - 0.56) traffic = true;
      else cost = Math.min(cost, 0.5);
    }
    if (!traffic) return cost;
    for (const b of crossings(p)) {
      const x = p.x - b.x,
        z = p.z - b.z;
      if (
        Math.abs(x * b.c + z * b.s) <= 0.45 &&
        Math.abs(z * b.c - x * b.s) < (b.wide ? 2.8 : 1.7)
      )
        return 0.48;
    }
    return stripes.length ? 4.8 : 1.65;
  };
}

import { box2 } from "./config.js";
// Project half extents directly onto both footprints' axes, preserving
// the 5 cm seam tolerance without allocating corners for every pair.
export function footprintsOverlap(a, b) {
  const A = box2(a),
    B = box2(b),
    dx = b.x - a.x,
    dz = b.z - a.z;
  if (2 * Math.max(Math.abs(dx), Math.abs(dz)) > A.w + A.d + B.w + B.d)
    return false;
  const c = Math.abs(Math.cos(a.a - b.a)),
    s = Math.abs(Math.sin(a.a - b.a));
  const ca = Math.cos(a.a),
    sa = Math.sin(a.a),
    cb = Math.cos(b.a),
    sb = Math.sin(b.a);
  return (
    Math.abs(dx * ca - dz * sa) * 2 + 0.1 < A.w + c * B.w + s * B.d &&
    Math.abs(dx * sa + dz * ca) * 2 + 0.1 < A.d + s * B.w + c * B.d &&
    Math.abs(dx * cb - dz * sb) * 2 + 0.1 < B.w + c * A.w + s * A.d &&
    Math.abs(dx * sb + dz * cb) * 2 + 0.1 < B.d + s * A.w + c * A.d
  );
}

// Two-metre cells run along the local X axis of each street. A home's
// front (+Z) points back at the pavement on either side of the street.
export const cell = 2;
export function frontage(objects, fits) {
  const cells = [];
  for (const road of objects) {
    if (
      road.type !== "road" ||
      road.highway ||
      road.cond === 0 ||
      road.len + 1e-6 < cell
    )
      continue;
    const count = Math.floor((road.len + 1e-6) / cell);
    for (const side of [-1, 1]) {
      const a = road.a + (side > 0 ? Math.PI : 0),
        c = Math.cos(a),
        s = Math.sin(a);
      for (let col = 0; col < count; col++)
        for (let row = 0; row < 4; row++) {
          const u = (col - (count - 1) / 2) * cell,
            v = (road.wide ? 3.9 : 2.8) + row * cell;
          const x = road.x + c * u - s * v,
            z = road.z - s * u - c * v;
          if (!fits({ type: "flat", x, z, a, lotW: 1.96, lotD: 1.96 })) break;
          cells.push({
            x,
            z,
            a,
            col,
            row,
            road: road.id,
            strip: road.id + ":" + side,
          });
        }
    }
  }
  return cells;
}
export function nearestCell(cells, p) {
  let best = 2.3,
    found;
  for (const q of cells) {
    const d = Math.hypot(p.x - q.x, p.z - q.z);
    if (d < best) {
      best = d;
      found = q;
    }
  }
  return found;
}
// Anchor the rectangle in street coordinates, even for gestures that begin
// in a gutter or finish off-grid. Complete each selected column to its curb.
export function marquee(cells, from, to = from) {
  if (!from || !cells.length) return [];
  const first =
    nearestCell(cells, from) ??
    nearestCell(cells, to) ??
    cells.reduce((best, q) => (distance(q) < distance(best) ? q : best));
  function distance(q) {
    return (q.x - from.x) ** 2 + (q.z - from.z) ** 2;
  }
  const project = axes({ ...from, a: first.a });
  const [u, v] = project(to);
  const depth = new Map();
  const key = (q) => q.strip + ":" + q.col;
  for (const q of cells) {
    const [x, y] = project(q);
    if (
      x < Math.min(0, u) - cell / 2 ||
      x >= Math.max(0, u) + cell / 2 ||
      y < Math.min(0, v) - cell / 2 ||
      y >= Math.max(0, v) + cell / 2
    )
      continue;
    depth.set(key(q), Math.max(depth.get(key(q)) ?? 0, q.row));
  }
  return cells.filter((q) => q.row <= depth.get(key(q)));
}
export function selection(cells, first, last, mode) {
  if (!first) return [];
  const strip = cells.filter((q) => q.strip === first.strip);
  if (mode === "Fill") {
    let lo = first.col,
      hi = lo;
    const cols = new Set(strip.map((q) => q.col));
    while (cols.has(lo - 1)) lo--;
    while (cols.has(hi + 1)) hi++;
    return strip.filter((q) => q.col >= lo && q.col <= hi);
  }
  if (!last) return [first];
  // Project the marquee onto the starting street, including the opposite
  // frontage of a block when two four-row strips meet.
  const project = axes(first);
  const [u, v] = project(last);
  return cells.filter((q) => {
    if (Math.abs(Math.sin(q.a - first.a)) > 0.001) return false;
    const [x, y] = project(q);
    if (
      q.strip !== first.strip &&
      (Math.cos(q.a - first.a) > -0.99999 ||
        Math.abs(y + (first.row + q.row - 7) * cell) > 0.45 ||
        Math.abs(x / cell - Math.round(x / cell)) > 0.025)
    )
      return false;
    return (
      x >= Math.min(0, u) - 0.01 &&
      x <= Math.max(0, u) + 0.01 &&
      y >= Math.min(0, v) - 0.01 &&
      y <= Math.max(0, v) + 0.01
    );
  });
}
function axes(origin) {
  const c = Math.cos(origin.a),
    s = Math.sin(origin.a);
  return (q) => [
    (q.x - origin.x) * c - (q.z - origin.z) * s,
    -(q.x - origin.x) * s - (q.z - origin.z) * c,
  ];
}
export function lots(cells, apartment = false, fits = () => true) {
  const plots = [],
    remaining = new Set(cells),
    min = apartment ? 3 : 1;
  // Sweep each pavement. Each rectangle starts at an actual curb, so no
  // rear-only parcels are created. Greedily maximize area at each anchor.
  const strips = new Map();
  for (const q of cells)
    if (q.row === 0) {
      if (!strips.has(q.strip)) strips.set(q.strip, []);
      strips.get(q.strip).push(q);
    }
  for (const edge of strips.values()) {
    edge.sort((a, b) => a.col - b.col);
    const start = edge[0],
      project = axes(start),
      grid = new Map();
    for (const q of remaining) {
      if (q.strip !== start.strip && Math.cos(q.a - start.a) > -0.99999)
        continue;
      const [u, v] = project(q),
        x = Math.round(u / cell),
        y = Math.round(v / cell);
      if (
        y < 0 ||
        y > 7 ||
        Math.abs(x * cell - u) > 0.05 ||
        Math.abs(y * cell - v) > 0.45
      )
        continue;
      if (q.strip !== start.strip && (y < 4 || q.row !== 7 - y)) continue;
      grid.set(x * 8 + y, q);
    }
    for (const anchor of edge) {
      if (!remaining.has(anchor)) continue;
      const base = (anchor.col - start.col) * 8;
      let limit = 8,
        best;
      for (let w = 1; w <= 8; w++) {
        let d = 0;
        while (d < limit && remaining.has(grid.get(base + (w - 1) * 8 + d)))
          d++;
        if (d < min) break;
        limit = d;
        if (w < min) continue;
        for (; d >= min && w * d > (best?.area || 0); d--) {
          const end = grid.get(base + (w - 1) * 8 + d - 1);
          const plot = [
            (anchor.x + end.x) / 2,
            (anchor.z + end.z) / 2,
            anchor.a,
            w * cell - 1,
            d * cell - 1,
            anchor.road,
          ];
          if (fits(plot, plots)) {
            best = { plot, w, d, area: w * d };
            break;
          }
        }
      }
      if (!best) continue;
      plots.push(best.plot);
      for (let i = 0; i < best.w; i++)
        for (let j = 0; j < best.d; j++)
          remaining.delete(grid.get(base + i * 8 + j));
    }
  }
  return plots;
}

// Two-metre cells run along the local X axis of each street. A home's
// front (+Z) points back at the pavement on either side of the street.
export const cell = 2;
export function frontage(objects, fits) {
  const cells = [];
  for (const road of objects) {
    if (road.type !== "road" || road.highway || road.cond === 0 || road.len < 4)
      continue;
    const count = Math.floor(road.len / cell);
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
          cells.push({ x, z, a, col, row, strip: road.id + ":" + side });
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
  return strip.filter(
    (q) =>
      q.col >= Math.min(first.col, last.col) &&
      q.col <= Math.max(first.col, last.col) &&
      q.row >= Math.min(first.row, last.row) &&
      q.row <= Math.max(first.row, last.row),
  );
}
export function lots(cells, apartment = false) {
  const plots = [],
    min = apartment ? 3 : 2;
  for (const strip of new Set(cells.map((q) => q.strip))) {
    const columns = new Map();
    for (const q of cells)
      if (q.strip === strip) {
        if (!columns.has(q.col)) columns.set(q.col, []);
        columns.get(q.col)[q.row] = q;
      }
    const depth = (i) => {
      let d = 0;
      while (columns.get(i)?.[d]) d++;
      return d;
    };
    const keys = [...columns.keys()].sort((a, b) => a - b);
    for (let i = keys[0]; i <= keys.at(-1); ) {
      let run = 0;
      while (depth(i + run) >= min) run++;
      if (run < min) {
        i++;
        continue;
      }
      const w =
        run <= 4
          ? run
          : apartment
            ? 3
            : run === 7
              ? 3
              : run === 5 || run === 6
                ? 2
                : [2, 4, 3][plots.length % 3];
      const d = Math.min(
        w,
        ...Array.from({ length: w }, (_, k) => depth(i + k)),
      );
      const start = columns.get(i)[0],
        end = columns.get(i + w - 1)[d - 1];
      plots.push([
        (start.x + end.x) / 2,
        (start.z + end.z) / 2,
        start.a,
        w * cell - 1,
        d * cell - 1,
      ]);
      i += w;
    }
  }
  return plots;
}

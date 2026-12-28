// Conservative bounds in 8m buckets. Keep original ordering within a
// bucket so overlapping streets and crossings behave like a linear scan.
export function nearby(items, radius) {
  if (items.length < 12) return () => items;
  const bins = new Map(),
    empty = [];
  const cell = (x) => Math.floor(x / 8);
  for (const item of items) {
    const { x, z, rx, rz } = radius(item);
    for (let i = cell(x - rx); i <= cell(x + rx); i++)
      for (let j = cell(z - rz); j <= cell(z + rz); j++) {
        const key = i * 1024 + j;
        if (!bins.has(key)) bins.set(key, []);
        bins.get(key).push(item);
      }
  }
  return (p) => bins.get(cell(p.x) * 1024 + cell(p.z)) ?? empty;
}

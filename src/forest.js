import { box2 } from "./config.js";

// Each trunk, its canopy pieces and its shadow share one root array.
export function forestIndex(roots) {
  const bins = new Map();
  const cell = (n) => Math.floor(n / 8);
  for (const root of roots) {
    const key = cell(root[0]) + "," + cell(root[1]);
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(root);
  }
  return function clearance(objects, already = null) {
    const cut = new Set();
    for (const r of objects) {
      if (r.type === "tree" || r.type === "fence" || r.type === "lamp")
        continue;
      const { w, d } = box2(r);
      const c = Math.cos(r.a),
        s = Math.sin(r.a);
      const dx = (Math.abs(c) * w + Math.abs(s) * d) / 2 + 3;
      const dz = (Math.abs(s) * w + Math.abs(c) * d) / 2 + 3;
      for (let i = cell(r.x - dx); i <= cell(r.x + dx); i++)
        for (let j = cell(r.z - dz); j <= cell(r.z + dz); j++)
          for (const root of bins.get(i + "," + j) || []) {
            if (already?.has(root) || cut.has(root)) continue;
            const x = root[0] - r.x,
              z = root[1] - r.z;
            const along = Math.max(0, Math.abs(x * c - z * s) - w / 2);
            const across = Math.max(0, Math.abs(x * s + z * c) - d / 2);
            const radius = root[2] * 1.25;
            if (along * along + across * across <= radius * radius)
              cut.add(root);
          }
    }
    return cut;
  };
}

export function plantedInWay(objects, roads, hit) {
  return objects.filter(
    (o) => o.type === "tree" && roads.some((r) => hit(o, r)),
  );
}

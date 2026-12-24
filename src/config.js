const I = (name, w, d, cost, upkeep, line) => ({
  name,
  w,
  d,
  cost,
  upkeep,
  line,
});
export const ITEMS = {
  flat: I("House", 5, 5, 8000, 200),
  road: I("Road", 0, 3.32, 120, 3, true),
  path: I("Path", 0, 1, 60, 1, true),
  parking: I("Parking", 5, 3.4, 1200, 30),
  park: I("Park", 7, 7, 3000, 80),
  store: I("Store", 5, 3.6, 4500, 100),
  lamp: I("Lamp", 0.8, 0.8, 300, 10),
  tree: I("Tree", 1.4, 1.4, 150, 2),
  bench: I("Bench", 1.6, 0.8, 200, 3),
  fence: I("Fence", 3, 0.4, 120, 1),
};
export const price = (o) =>
  Math.round(ITEMS[o.type].cost * (o.len ? o.len / 2 : 1));
export const LAKES = [
    [-28, 20, 12],
    [24, -30, 7],
    [8, 30, 4],
  ],
  WOODS = [
    [-32, -24, 17],
    [32, 30, 14],
    [-6, -40, 9],
    [42, -12, 7],
  ];
export function height(x, z) {
  let y =
    (Math.sin(x * 0.11) * Math.cos(z * 0.09) + Math.sin((x + z) * 0.06)) * 0.8;
  for (const [a, b, r] of LAKES) {
    const d = Math.hypot(x - a, z - b);
    if (d < r) return -1.3 * (1 - (d / r) ** 2);
    if (d < r + 6) y *= (d - r) / 6;
  }
  return y;
}
export const edge = (a) => 60 + 4 * Math.sin(3 * a) + 3 * Math.cos(5 * a);
export const box2 = (o) => ({
  w: o.len || ITEMS[o.type].w,
  d: ITEMS[o.type].d,
});

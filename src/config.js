const I = (name, w, d, cost, upkeep, line) => ({
  name,
  w,
  d,
  cost,
  upkeep,
  line,
});
export const ITEMS = {
  gate: I("Entrance gate", 3.8, 0.65, 950, 12),
  flat: I("House", 5, 5, 8000, 200),
  road: I("Road", 0, 3.32, 120, 3, true),
  path: I("Path", 0, 1, 60, 1, true),
  parking: I("Parking", 5, 3.4, 1200, 30),
  park: I("Park", 7, 7, 3000, 80),
  store: I("Store", 5, 3.6, 4500, 100),
  security: I("Security post", 2.4, 2.4, 2600, 90),
  lamp: I("Lamp", 0.8, 0.8, 300, 10),
  tree: I("Tree", 1.4, 1.4, 150, 2),
  bench: I("Bench", 1.6, 0.8, 200, 3),
  fence: I("Fence", 3, 0.4, 120, 1),
};
export const surfaces = {
  asphalt: { name: "Asphalt", cost: 120, upkeep: 3, color: 0x4d535b },
  sand: { name: "Sand", cost: 45, upkeep: 5, color: 0xd5a358 },
  gravel: { name: "Gravel", cost: 80, upkeep: 4, color: 0x90867b },
};
export const label = (o) =>
  o.highway
    ? "Highway"
    : o.special
      ? o.special
      : o.rich
        ? "Estate " + (o.roomsPerFloor ? "apartments" : "homes")
        : o.roomsPerFloor === 5
          ? "Apartment"
          : o.type === "road"
            ? surfaces[o.surface || "asphalt"].name + " road"
            : ITEMS[o.type].name;
const rates = (o) =>
  o.type === "road" ? surfaces[o.surface || "asphalt"] : ITEMS[o.type];
export const price = (o) =>
  (o.rich ? 1.5 : 1) *
  (o.unlock === 5000 ? 3 : o.unlock ? 1.7 : 1) *
  (o.roomsPerFloor === 5
    ? 24000
    : Math.round(rates(o).cost * (o.len ? o.len / 2 : 1)));
export const upkeep = (o) =>
  o.fixed || o.feeder
    ? 0
    : o.units
      ? 200 + 85 * (o.units.length - 1)
      : Math.round(rates(o).upkeep * (o.len ? o.len / 2 : 1));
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
  d: o.highway ? 5.6 : ITEMS[o.type].d,
});

export const unlocks = [
  { unlock: 1000, type: "store", special: "Market hall", level: 3 },
  { unlock: 2000, type: "park", special: "Festival gardens", level: 3 },
  { unlock: 4000, type: "parking", special: "Compact parking", level: 3 },
  { unlock: 5000, type: "flat", special: "Sky residences", roomsPerFloor: 5 },
];

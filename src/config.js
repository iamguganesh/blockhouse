import { bankDistance } from "./river.js";
const I = (name, w, d, cost, upkeep, line) => ({
  name,
  w,
  d,
  cost,
  upkeep,
  line,
});
export const ITEMS = {
  trafficPost: { ...I("Traffic police post", 1, 1, 450, 12), radius:8,
    policing:"1×1 · Directs queues and helps blocked drivers reverse within 8 m" },
  trafficHQ: { ...I("Traffic police station", 3, 3, 3200, 75), radius:24,
    policing:"3×3 · Faster jam response and emergency priority within 24 m" },
  hall: { ...I("Community hall", 4, 3, 2400, 45), benefit: "+8 satisfaction for homes citywide" },
  purifier: { ...I("Air filtration centre", 4, 3, 4900, 90), radius: 22, benefit: "Halves industrial and landfill air pollution at homes within 22 m" },
  granary: I("Farm storage", 4, 3, 600, 12),
  farm: I("Farm", 6, 5, 0, 0),
  nightmarket: I("Night market", 6, 5, 2600, 60),
  teahouse: I("Night tea house", 6, 5, 1800, 42),
  theatre: I("Theatre", 6, 5, 5800, 130),
  cinema: I("Cinema", 6, 5, 6500, 155),
  comedy: I("Comedy club", 5, 4, 3400, 85),
  busstop: I("Bus stop", 2, 1, 350, 8),
  busstand: I("Bus stand", 4, 2, 1600, 42),
  metro: I("Subway station", 3, 2.4, 4500, 100),
  rail: I("Railway station", 5, 3, 5400, 120),
  university: I("University", 8, 6, 9500, 215),
  bank: I("Community bank", 5, 4, 4600, 95),
  landfill: I("Landfill", 7, 6, 850, 35),
  graveyard: I("Graveyard", 6, 5, 3000, 75),
  school: I("School", 6, 5, 6200, 155),
  clinic: I("Health clinic", 5, 4, 4300, 120),
  sewer: I("Sewage pumping station", 4, 3, 1350, 27),
  water: I("Water tower", 3.2, 3.2, 1400, 48),
  solar: I("Solar array", 5, 4, 2100, 65),
  recycling: I("Recycling centre", 4, 3, 1600, 55),
  firehouse: I("Fire station", 5, 4, 5500, 160),
  pump: I("Flood pump", 3, 3, 4200, 105),
  shelter: I("Earthquake bunker", 6, 5, 8500, 190),
  factory: I("Factory", 8, 6, 0, 0),
  company: I("Company office", 6, 6, 0, 0),
  circle: I("Roundabout", 10, 10, 6000, 70),
  bridge: I("Flyover", 24, 3.5, 15000, 145),
  gate: I("Entrance gate", 3.8, 0.65, 950, 12),
  flat: I("House", 5, 5, 8000, 200),
  road: I("Road", 0, 3.32, 80, 3, true),
  path: I("Walking pavement", 0, 1, 60, 1, true),
  parking: I("Parking", 5, 3.4, 1200, 30),
  palace: I("Old Palace",14,12,9500,240),
  gardens: I("Grand Park",25,25,14000,320),
  maple: I("Red maple",1.6,1.6,145,2),
  blossom: I("Pink cherry",1.6,1.6,160,2),
  ginkgo: I("Gold ginkgo",1.5,1.5,140,2),
  lavender: I("Lavender",1,1,50,1),
  hedge: I("Green bush",1,1,40,1),
  park: I("Park", 7, 7, 3000, 80),
  store: I("Store", 5, 3.6, 4500, 100),
  security: I("Security post", 2.4, 2.4, 2600, 90),
  bin: I("Street bin", 0.68, 0.68, 95, 2),
  lamp: I("Roadside lamp", 0.8, 0.8, 300, 10),
  tree: I("Tree", 1.4, 1.4, 150, 2),
  bench: I("Bench", 1.6, 0.8, 200, 3),
  fence: I("Fence", 3, 0.4, 120, 1),
};
export const surfaces = {
  asphalt: { name: "Asphalt", capacity:42, cost: 80, upkeep: 3, color: 0x4d535b },
  express: { name: "City Highway", capacity:60, cost:180, upkeep:7, color:0x303d4a },
  sand: { name: "Sand", capacity:18, cost: 45, upkeep: 5, color: 0xbfa882, pattern: 4 },
  gravel: { name: "Gravel", capacity:28, cost: 62, upkeep: 4, color: 0x90867b },
  stone: { name: "Stone", cost: 105, upkeep: 3, capacity: 30, color: 0x89887f, pattern: 1 },
  brick: { name: "Brick", cost: 95, upkeep: 4, capacity: 26, color: 0xa46148, pattern: 2 },
  concrete: { name: "Concrete", cost: 150, upkeep: 2, capacity: 42, color: 0xaaa99f, pattern: 3 },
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
            ? o.flyover ? "Flyover ramps" : o.surface==="express" ? surfaces.express.name : surfaces[o.surface || "asphalt"].name + " road"
            : ITEMS[o.type].name;
const rates = (o) =>
  o.type === "road" ? surfaces[o.surface || "asphalt"] : ITEMS[o.type];
export const price = (o) =>
  (o.regional ? 4 : o.generator ? 1.6 : 1) *
  (o.rich ? 1.5 : 1) *
  (o.unlock === 5000
    ? 3
    : o.unlock && ["store", "parking", "park"].includes(o.type)
      ? 1.7
      : 1) *
  (o.roomsPerFloor === 5
    ? 24000
    : Math.round(rates(o).cost * (o.len ? o.len / 2 : 1)));
export const upkeep = (o) =>
  o.fixed || o.feeder
    ? 0
    : o.units
      ? 200 + 85 * (o.units.length - 1)
      : Math.round(rates(o).upkeep * (o.len ? o.len / 2 : 1));
export const WOODS = [
  [-32, -24, 17],
  [32, 30, 14],
  [-6, -40, 9],
  [42, -12, 7],
  [-120, -26, 9],
  [-78, 42, 13],
  [92, -15, 10],
  [114, 58, 15],
  [-130, 115, 12],
  [45, 129, 11],
  [-8, 90, 10],
  [144, 142, 12],
];
export function height(x, z) {
  let y =
    (Math.sin(x * 0.11) * Math.cos(z * 0.09) + Math.sin((x + z) * 0.06)) * 0.8;
  // Flat crossing datum for roads, walkers and existing saved structures.
  const bank = bankDistance(x, z);
  if (bank <= 1) return 0;
  y *= Math.min(1, (bank - 1) / 6);
  const rim = Math.max(0, Math.abs(x) - 166, -z - 60, z - 166);
  return (
    y +
    Math.min(1, (bank - 1) / 6) *
      Math.min(1, rim / 24) *
      (7 +
        3 * Math.sin(x * 0.11 + z * 0.07) +
        3 * Math.cos(z * 0.24 - x * 0.04) +
        1.3 * Math.sin(x * 0.38 - z * 0.13))
  );
}
export const edge = (a) => 60 + 4 * Math.sin(3 * a) + 3 * Math.cos(5 * a);
export const box2 = (o) =>
  o.regional
    ? { w: 8, d: 6 }
    : {
        w: o.lotW || o.len || ITEMS[o.type].w,
        d: o.highway ? 5.6 : o.wide ? 5.52 : o.lotD || ITEMS[o.type].d,
      };

export const unlocks = [
  { type:"trafficHQ", group:"Services", special:ITEMS.trafficHQ.name, unlock:500 },
  { type: "hall", group: "Services", special: ITEMS.hall.name, unlock: 350 },
  { type: "purifier", group: "Services", special: ITEMS.purifier.name, unlock: 1250 },
  {
    type: "solar",
    generator: true,
    level: 1,
    group: "Utilities",
    special: "Generator",
    unlock: 50,
  },
  {
    type: "solar",
    regional: true,
    level: 1,
    group: "Utilities",
    special: "Solar power station",
    unlock: 400,
  },
  {
    unlock: 800,
    type: "clinic",
    level: 3,
    special: "General hospital",
    group: "Services",
  },
  {
    unlock: 10000,
    type: "park",
    level: 5,
    special: "Centenary spire",
    group: "Outdoors",
  },
  { unlock: 125, type: "store", special: "Market hall", level: 3 },
  { unlock: 450, type: "park", special: "Festival gardens", level: 3 },
  { unlock: 1400, type: "circle", group: "Roads", special: "Roundabout" },
  { unlock: 2000, type: "bridge", group: "Roads", special: "Flyover" },
  { unlock: 6000, type: "flat", special: "Sky residences", roomsPerFloor: 5 },
];

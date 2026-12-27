import { make, apartments, addFloor } from "./sim.js";
import { settle, people } from "./life.js";
import { newLine } from "./transit.js";
import { staffing } from "./civic.js";
import { capitalCost, privateLot } from "./economy.js";

// A separate, playable save. All objects participate in the normal simulation.
export function quayTown(s) {
  s.quay = true;
  s.clock = 15;
  s.money = 36000;
  const put = (t, x, z, a = 0, options = {}) => {
    const o = Object.assign(make(t, x, z, a), { level: 1, cond: 100 }, options);
    s.objects.push(o);
    return o;
  };
  for (const x of [-40, -20, 0, 20]) {
    const start = x === 0 ? -51 : -10;
    put("road", x, (start + 30) / 2, -Math.PI / 2, {
      len: 30 - start,
      wide: x === 0,
    });
  }
  for (const z of [-10, 10, 30])
    put("road", -10, z, 0, { len: 60, wide: z === 10 });
  const rows = [
    [-15, 0, ["water", "solar", "solar", "landfill", "firehouse", "security"]],
    [-5, Math.PI, ["flat", "flat", "flat", "flat", "university", null]],
    [4, 0, ["flat", "flat", "store", "company", "bank", "clinic"]],
    [16, Math.PI, ["flat", "flat", "company", "company", "store", "flat"]],
    [24, 0, ["flat", "flat", "apartments", "park", "apartments", "store"]],
    [33.46, Math.PI, ["parking", "parking", null, "parking", null, "parking"]],
  ];
  for (const [z, a, types] of rows)
    types.forEach((type, i) => {
      if (!type) return;
      const x = [-34, -26, -14, -6, 6, 14][i];
      const apartment = type === "apartments";
      const b = put(
        apartment ? "flat" : type,
        type === "university"
          ? 10
          : type === "park" || type === "landfill"
            ? -6.5
            : x,
        z,
        a,
      );
      if (["water", "solar"].includes(type)) b.level = 3;
      if (type === "company") b.level = i === 2 ? 3 : 1;
      if (type === "store") b.shopStyle = i % 3;
      if (privateLot(b)) {
        b.zoned = true;
        b.lotW = type === "flat" ? 5 : 6.5;
        b.lotD = type === "store" ? 4 : type === "flat" ? 5 : 6;
      }
      if (apartment) {
        apartments(b);
        for (let j = 0; j < (i === 2 ? 4 : 2); j++) addFloor(b);
      }
      if (b.units) {
        b.style = (i + Math.round(z + 20)) % 7;
        b.units.forEach((u, j) => {
          u.occupied = j < 12;
        });
      }
    });
  for (const x of [-14, 6]) {
    put("bench", x, 33.2);
    for (const side of [-1, 1]) put("tree", x + side * 2.3, 33.5);
  }
  put("path", 7, 35.8, 0, { len: 22 });
  for (const x of [-30, -10, 10])
    for (const z of [5, 15, 25]) if (x !== -10 || z !== 25) put("tree", x, z);
  const stops = [-30, 10].map((x) => put("busstop", x, 6.65, Math.PI));
  for (const x of [-30, 10]) put("tree", x, 20);
  for (const x of [-37.2, -22.8, -16, -9.8, 4, 16]) put("lamp", x, 6.7);
  for (const b of s.objects) b.capital = capitalCost(b);
  settle(s);
  newLine(
    s,
    stops.map((o) => o.id),
  );
  settle(s);
  const residents = people(s);
  s.peak = residents.length;
  for (let i = 0; i < 12; i++) staffing(s, residents, true);
  settle(s);
  return s;
}

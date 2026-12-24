import { make, normalize } from "./src/sim.js";
export function fresh() {
  const home = make("flat", 0, -3);
  home.units[0].occupied = true;
  return normalize({
    v: 4,
    money: 20000,
    day: 1,
    clock: 15,
    objects: [
      home,
      make("park", -7, -4),
      { ...make("road", 33, 2.5, 0, 84), fixed: true },
    ],
  });
}

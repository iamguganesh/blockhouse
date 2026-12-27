import { miniature } from "./miniatures.js";

// Local +Z is forward. Keep the same wheelbase envelope for parking and routing.
export const fleetStyles = [
  "hatch",
  "pickup",
  "coupe",
  "wagon",
  "taxi",
  "camper",
];
const finishes = [0x22ae9f, 0xe0613c, 0x425cc7, 0x668156, 0xffb324, 0x58b7cf];
export function passenger(id, paint = finishes[id % fleetStyles.length]) {
  const kind = fleetStyles[id % fleetStyles.length];
  const pickup = kind === "pickup",
    sport = kind === "coupe",
    van = kind === "camper",
    wagon = kind === "wagon",
    cab = kind === "taxi",
    hatch = kind === "hatch";
  const color = cab ? 0xffb324 : paint;
  const length = hatch ? 1.72 : 2,
    belt = sport ? 0.49 : van ? 0.68 : 0.58;
  const top = van ? 1.23 : sport ? 0.8 : pickup || wagon ? 1.02 : 0.94;
  const rear = pickup
    ? -0.08
    : van || wagon || hatch
      ? -length / 2 + 0.07
      : -0.7;
  const front = van ? 0.89 : sport ? 0.55 : 0.49;
  const ink = 0x162434,
    glass = 0x294963,
    chrome = 0xc6d6d9,
    white = 0xfff5d9;
  return miniature("passenger:" + kind + ":" + color, (part) => {
    const box = (...args) => part("block", ...args);
    box(ink, 0, 0.235, 0, 0.94, 0.14, length - 0.05);
    part("soft", color, 0, (belt + 0.22) / 2, 0, 1, belt - 0.22, length);
    const h = top - belt,
      slope = sport ? 0.33 : van ? 0.06 : 0.17,
      backSlope = sport ? 0.35 : pickup || van || wagon ? 0.04 : 0.14;
    const a = rear + backSlope,
      b = front - slope,
      mid = (a + b) / 2;
    box(glass, 0, belt + h / 2, mid, 0.88, h, b - a);
    for (const [z, run] of [
      [b, slope],
      [a, -backSlope],
    ]) {
      part(
        "wedge",
        glass,
        0,
        belt,
        z,
        Math.abs(run),
        h,
        0.88,
        0,
        (-Math.sign(run) * Math.PI) / 2,
      );
      const angle = -Math.atan(run / h);
      box(
        glass,
        0,
        belt + h / 2,
        z + run / 2,
        0.88,
        Math.hypot(h, run),
        0.055,
        angle,
      );
      for (const sign of [-1, 1])
        box(
          van ? white : color,
          sign * 0.434,
          belt + h / 2,
          z + run / 2,
          0.047,
          Math.hypot(h, run),
          0.065,
          angle,
        );
    }
    part(
      "soft",
      van || hatch ? white : color,
      0,
      top,
      mid,
      0.94,
      0.083,
      b - a + 0.13,
    );
    for (const side of [-1, 1]) {
      if (!pickup) box(ink, side * 0.445, belt + h / 2, mid, 0.03, h, 0.065);
      box(chrome, side * 0.5, belt - 0.09, mid, 0.03, 0.033, 0.14);
      box(ink, side * 0.495, belt + 0.06, b, 0.14, 0.07, 0.09);
      box(white, side * 0.325, belt - 0.12, length / 2, 0.22, 0.105, 0.048);
      box(0xe8332c, side * 0.34, belt - 0.13, -length / 2, 0.19, 0.135, 0.035);
      for (const z of [-1, 1]) {
        const axle = z * length * 0.31;
        part(
          "tube",
          0x18212d,
          side * 0.465,
          0.198,
          axle,
          0.39,
          0.16,
          0.39,
          0,
          0,
          Math.PI / 2,
        );
        part(
          "tube",
          chrome,
          side * 0.55,
          0.198,
          axle,
          0.218,
          0.022,
          0.218,
          0,
          0,
          Math.PI / 2,
        );
        part(
          "tube",
          ink,
          side * 0.565,
          0.198,
          axle,
          0.092,
          0.025,
          0.092,
          0,
          0,
          Math.PI / 2,
        );
      }
      if (pickup) box(color, side * 0.445, belt + 0.06, -0.54, 0.1, 0.19, 0.88);
      if (wagon) box(ink, side * 0.35, top + 0.07, mid, 0.052, 0.075, b - a);
      if (sport)
        for (const [z, y, d] of [
          [0.76, belt, 0.37],
          [mid, top + 0.045, b - a],
          [-0.83, belt, 0.23],
        ])
          box(white, side * 0.09, y, z, 0.105, 0.015, d);
      if (cab)
        for (let j = 0; j < 8; j++)
          box(
            ink,
            side * 0.499,
            belt - 0.115 + (j % 2) * 0.055,
            j * 0.112 - 0.45,
            0.018,
            0.068,
            0.11,
          );
      if (van) box(white, side * 0.448, 0.9, -0.49, 0.023, 0.42, 0.76);
    }
    box(ink, 0, 0.37, length / 2, 0.39, 0.114, 0.035);
    box(chrome, 0, 0.254, length / 2, 0.89, 0.058, 0.05);
    box(white, 0, 0.35, -length / 2, 0.23, 0.083, 0.042);
    if (pickup) {
      box(ink, 0, belt, -0.54, 0.8, 0.027, 0.75);
      box(color, 0, belt + 0.06, -0.935, 0.89, 0.17, 0.1);
      for (let i = -2; i <= 2; i++)
        box(0x42515b, i * 0.145, belt + 0.02, -0.54, 0.038, 0.025, 0.69);
    }
    if (cab) box(white, 0, top + 0.113, mid, 0.4, 0.15, 0.18);
    if (wagon)
      for (const z of [-0.57, 0.04])
        box(chrome, 0, top + 0.12, z, 0.78, 0.044, 0.06);
    if (van) part("soft", white, 0, top + 0.09, -0.29, 0.67, 0.14, 0.74);
  });
}

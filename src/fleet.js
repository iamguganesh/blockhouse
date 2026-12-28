import { miniature } from "./miniatures.js";

// Local +Z is forward. Keep the same wheelbase envelope for parking and routing.
export const fleetStyles = [
  "hatch",
  "pickup",
  "coupe",
  "wagon",
  "taxi",
  "camper",
  "roadster",
  "trail",
  "micro",
  "courier",
  "executive",
  "surf",
];
const finishes = [
  0x22ae9f, 0xe0613c, 0x425cc7, 0x668156, 0xffb324, 0x58b7cf, 0xc92649,
  0x80923b, 0x85dcea, 0xf68525, 0x344361, 0x35b7a6,
];
// Length, shoulder height, roof height, rear and front windscreen bases.
const profiles = {
  hatch: [1.72, 0.58, 0.94, -0.79, 0.49],
  pickup: [2, 0.58, 1.02, -0.08, 0.49],
  coupe: [2, 0.49, 0.8, -0.7, 0.55],
  wagon: [2, 0.58, 1.02, -0.93, 0.49],
  taxi: [2, 0.58, 0.94, -0.7, 0.49],
  camper: [2, 0.68, 1.23, -0.93, 0.89],
  roadster: [1.94, 0.48, 0.81, -0.59, 0.42],
  trail: [1.85, 0.68, 1.11, -0.85, 0.43],
  micro: [1.48, 0.57, 0.98, -0.65, 0.53],
  courier: [2, 0.64, 1.2, -0.93, 0.78],
  executive: [2, 0.55, 0.9, -0.76, 0.55],
  surf: [2, 0.67, 1.16, -0.93, 0.92],
};
export function bodyProfile(id) {
  const kind = fleetStyles[id % fleetStyles.length];
  const [length, belt, top, rear, front] = profiles[kind];
  return { kind, length, belt, top, rear, front };
}
export function passenger(id, paint = finishes[id % fleetStyles.length]) {
  const { kind, length, belt, top, rear, front } = bodyProfile(id);
  const pickup = kind === "pickup",
    sport = kind === "coupe",
    van = kind === "camper",
    wagon = kind === "wagon",
    cab = kind === "taxi",
    hatch = kind === "hatch",
    open = kind === "roadster",
    trail = kind === "trail",
    micro = kind === "micro",
    courier = kind === "courier",
    lux = kind === "executive",
    surf = kind === "surf";
  const color = cab ? 0xffb324 : paint;
  const ink = 0x162434,
    glass = 0x294963,
    chrome = 0xc6d6d9,
    white = 0xfff5d9;
  return miniature("passenger:" + kind + ":" + color, (part) => {
    const box = (...args) => part("block", ...args);
    box(ink, 0, 0.235, 0, 0.94, 0.14, length - 0.05);
    part("soft", color, 0, (belt + 0.22) / 2, 0, 1, belt - 0.22, length);
    const h = top - belt,
      slope = sport
        ? 0.33
        : lux
          ? 0.26
          : van || trail || surf || courier
            ? 0.06
            : 0.17,
      backSlope = sport
        ? 0.35
        : pickup || van || wagon || trail || courier || surf
          ? 0.04
          : 0.14;
    const a = rear + backSlope,
      b = front - slope,
      mid = (a + b) / 2;
    if (open) {
      box(ink, 0, belt, -0.11, 0.84, 0.045, 0.95);
      for (const side of [-1, 1]) {
        part(
          "soft",
          0xc3824d,
          side * 0.207,
          0.61,
          -0.32,
          0.31,
          0.32,
          0.13,
          -0.14,
        );
        part("soft", 0xe1a975, side * 0.207, 0.794, -0.345, 0.21, 0.13, 0.1);
        box(color, side * 0.46, 0.5, -0.11, 0.08, 0.064, 0.96);
      }
    } else box(glass, 0, belt + h / 2, mid, 0.88, h, b - a);
    for (const [z, run] of [
      [b, slope],
      [a, -backSlope],
    ]) {
      if (open && run < 0) continue;
      if (!open)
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
    if (!open)
      part(
        "soft",
        van || hatch || surf ? white : micro || trail ? ink : color,
        0,
        top,
        mid,
        0.94,
        0.083,
        b - a + 0.13,
      );
    for (const side of [-1, 1]) {
      if (!pickup && !open)
        box(ink, side * 0.445, belt + h / 2, mid, 0.03, h, 0.065);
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
      if (trail) {
        box(ink, side * 0.503, 0.251, 0, 0.087, 0.088, 1.51);
        for (const z of [-0.57, 0.57])
          box(ink, side * 0.499, 0.422, z, 0.087, 0.094, 0.49);
        box(ink, side * 0.36, top + 0.09, mid, 0.048, 0.11, 1.03);
      }
      if (courier) {
        box(white, side * 0.449, 0.91, -0.32, 0.06, 0.55, 1.19);
        box(color, side * 0.482, 0.93, -0.32, 0.02, 0.21, 0.49);
        box(ink, side * 0.494, 0.93, -0.32, 0.02, 0.032, 0.3);
      }
      if (surf) {
        box(white, side * 0.497, 0.598, 0, 0.024, 0.16, 1.88);
        for (const z of [-0.58, 0.55])
          box(white, side * 0.445, 0.915, z, 0.043, 0.5, 0.046);
      }
      if (lux || micro)
        box(
          lux ? chrome : ink,
          side * 0.491,
          belt - 0.084,
          0,
          0.023,
          0.032,
          length * 0.72,
        );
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
    if (surf || trail) {
      for (const z of [-0.56, 0.29])
        box(ink, 0, top + 0.1, z, 0.886, 0.06, 0.07);
      if (surf) {
        part("oval", 0xffb126, 0, top + 0.17, -0.06, 0.48, 0.1, 1.87);
        box(white, 0, top + 0.22, -0.06, 0.057, 0.014, 1.58);
        for (const z of [-0.56, 0.29])
          box(ink, 0, top + 0.234, z, 0.46, 0.024, 0.043);
      } else {
        part("tube", ink, 0, 0.65, -0.936, 0.49, 0.17, 0.49, Math.PI / 2);
        part("tube", chrome, 0, 0.65, -1.022, 0.28, 0.03, 0.28, Math.PI / 2);
        part("soft", 0xad7946, 0, top + 0.22, -0.19, 0.67, 0.21, 0.64);
        for (const x of [-0.18, 0.18])
          box(ink, x, top + 0.327, -0.19, 0.05, 0.024, 0.59);
      }
    }
    if (lux) {
      box(glass, 0, top + 0.044, mid, 0.69, 0.017, b - a - 0.065);
      box(chrome, 0, 0.395, 1, 0.501, 0.207, 0.046);
      for (let i = -3; i <= 3; i++)
        box(ink, i * 0.064, 0.4, 1.027, 0.038, 0.153, 0.012);
    } else if (!micro)
      box(ink, 0, belt - 0.124, length / 2, 0.39, 0.114, 0.035);
    if (micro) box(ink, 0, belt - 0.12, length / 2, 0.45, 0.043, 0.029);
    box(white, 0, 0.276, length / 2 + 0.029, 0.211, 0.069, 0.015);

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

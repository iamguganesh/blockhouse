import { miniature } from "./miniatures.js";
import { seatsAt, chair } from "./shows.js";

export function stage(o) {
  if (o.type === "nightmarket") return market(o);
  const cinema = o.type === "cinema",
    club = o.type === "comedy",
    w = club ? 5 : 6,
    d = club ? 4 : 5;
  const gold = 0xffbd47,
    ink = 0x192c43,
    cream = 0xfff4c9,
    accent = cinema ? 0x1695aa : club ? 0xa84274 : 0xaf2638;
  return miniature("stage" + o.type + seatsAt(o), (p) => {
    const box = (...args) => p("block", ...args);
    box(0x819097, 0, -0.31, 0, w, 0.82, d);
    box(0xa96949, 0, 0.26, -d / 4, w - 0.18, 0.33, d / 2);
    box(ink, 0, 1.82, -d / 2 + 0.32, w - 0.1, 3.42, 0.6);
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.33);
      box(accent, x, 1.9, -d / 4, 0.48, 3.74, d / 2);
      box(gold, x, 1.92, 0.016, 0.3, 3.58, 0.06);
      box(ink, x, 0.24, d / 4, 0.19, 0.29, d / 2);
      for (let j = 0; j < 5; j++)
        p("oval", cream, x, 0.77 + j * 0.59, 0.075, 0.13, 0.13, 0.13);
    }
    box(ink, 0, 3.78, -d / 4, w, 0.25, d / 2 + 0.18);
    box(accent, 0, 3.65, 0.14, w - 0.2, 0.44, 0.22);
    for (let i = -8; i <= 8; i++)
      p("oval", cream, (i * (w - 0.6)) / 16, 3.68, 0.27, 0.14, 0.14, 0.1);
    if (cinema) {
      box(0x8fd6ed, 0, 1.96, -1.82, 4.85, 2.64, 0.17);
      p("oval", gold, 1.36, 2.56, -1.69, 0.84, 0.84, 0.11);
      for (let i = -2; i <= 2; i++)
        p(
          "stone",
          i % 2 ? 0x2c7880 : 0x418cb0,
          i * 0.83,
          1.19,
          -1.65,
          1.38,
          i % 2 ? 1.98 : 1.13,
          0.17,
        );
      for (const x of [-0.52, 0.52]) {
        p("tube", cream, x, 4.24, -0.17, 1, 0.27, 1, Math.PI / 2);
        for (let i = 0; i < 5; i++)
          p(
            "oval",
            ink,
            x + 0.28 * Math.cos(i * 1.257),
            4.24 + 0.28 * Math.sin(i * 1.257),
            0,
            0.16,
            0.16,
            0.07,
          );
      }
    } else if (club) {
      for (let i = -2; i <= 2; i++)
        box(0xea728b, i * 0.62, 2, -1.34, 0.16, 2.1 - Math.abs(i) * 0.54, 0.09);
      p("tube", ink, 0, 1.11, -0.43, 0.08, 1.33, 0.08);
      p("oval", cream, 0, 1.82, -0.43, 0.26, 0.32, 0.26);
      p("ring", gold, 0, 4.23, 0, 1.25, 1.25, 1);
      p("oval", ink, 0, 4.24, -0.1, 1, 1, 0.16);
      for (const x of [-0.17, 0.17])
        p("oval", cream, x, 4.4, 0.02, 0.1, 0.12, 0.1);
      for (let i = -2; i <= 2; i++)
        box(cream, i * 0.1, 4.06 + 0.024 * i * i, 0.03, 0.108, 0.07, 0.05);
    } else {
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++)
          p(
            "soft",
            i % 2 ? 0xd43a45 : 0x93223a,
            side * (2.1 - i * 0.29),
            1.91,
            -0.55,
            0.36,
            3.17,
            0.43,
            0,
            0,
            side * -0.065 * i,
          );
      for (let i = 0; i < 5; i++)
        box(gold, 0, 4.13, 0.05, 0.19, 1.27, 0.23, 0, 0, (i * Math.PI) / 5);
      for (const x of [-0.72, 0, 0.72])
        p(
          "oval",
          cream,
          x,
          1.94 + Math.cos(4 * x) * 0.39,
          -1.81,
          0.14,
          0.14,
          0.1,
        );
    }
    for (let i = 0; i < seatsAt(o); i++) {
      const [x, z] = chair(o, i);
      box(ink, x, 0.25, z, 0.39, 0.32, 0.35);
      p("soft", accent, x, 0.45, z, 0.65, 0.18, 0.53);
      p("soft", accent, x, 0.65, z + 0.25, 0.65, 0.61, 0.13);
    }
  });
}

// Two food stalls, a string of lanterns and shared outdoor seating.
function market(o) {
  return miniature("night-market-" + seatsAt(o), (p) => {
    const box = (...a) => p("block", ...a);
    const wood = 0x9b5739,
      gold = 0xffbd55,
      cream = 0xffedc7;
    box(0x65737a, 0, -0.31, 0, 6, 0.82, 5);
    for (const side of [-1, 1]) {
      const x = side * 1.43,
        paint = side < 0 ? 0xc44337 : 0x168782;
      box(wood, x, 1.05, -2.09, 2.56, 1.94, 0.16);
      box(paint, x, 0.51, -0.53, 2.54, 0.82, 0.45);
      box(cream, x, 0.95, -0.53, 2.68, 0.1, 0.59);
      for (const sign of [-1, 1]) {
        box(wood, x + sign * 1.21, 1.15, -0.81, 0.11, 2.16, 0.11);
        box(gold, x + sign * 0.89, 0.58, -0.292, 0.44, 0.42, 0.04);
      }
      for (let i = -4; i <= 4; i++) {
        const c = i % 2 ? cream : paint;
        box(c, x + i * 0.3, 2.31, -1.54, 0.303, 0.12, 1.55, 0.19);
        box(c, x + i * 0.3, 2.08, -0.79, 0.303, 0.24, 0.11);
        if (i % 2) {
          p("taper", cream, x + i * 0.24, 1.085, -0.49, 0.32, 0.17, 0.32);
          p(
            "stone",
            side < 0 ? 0xe3943c : 0x68a542,
            x + i * 0.24,
            1.18,
            -0.49,
            0.25,
            0.15,
            0.25,
          );
        }
      }
      box(wood, side * 2.89, 1.51, -0.12, 0.085, 2.99, 0.085);
    }
    for (let i = -2; i <= 2; i++) {
      const y = 2.46 + 0.07 * i * i;
      p("tube", i % 2 ? 0xff7246 : gold, i * 1.16, y, -0.12, 0.27, 0.39, 0.27);
      box(wood, i * 1.16, y + 0.208, -0.12, 0.22, 0.048, 0.22);
      box(wood, i * 1.16, y + 0.25, -0.12, 1.18, 0.035, 0.035, 0, 0, 0.12 * i);
    }
    for (let i = 0; i < seatsAt(o); i++) {
      const [x, z] = chair(o, i);
      if (i % 2 === 0) {
        p("tube", wood, x + 0.55, 0.455, z, 0.1, 0.71, 0.1);
        p("tube", cream, x + 0.55, 0.825, z, 0.59, 0.06, 0.59);
        p("tube", 0xe2543b, x + 0.55, 0.943, z - 0.13, 0.1, 0.19, 0.1);
      }
      p("tube", wood, x, 0.3, z, 0.13, 0.4, 0.13);
      p("tube", gold, x, 0.52, z, 0.44, 0.09, 0.44);
    }
  });
}

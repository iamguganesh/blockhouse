import { miniature } from "./miniatures.js";

const milk = 0xffefd6,
  wood = 0xab623a,
  slate = 0x293b49,
  brick = 0xb74d33;
const designs = [
  // wall, accent, roof
  [0xf2ce89, 0x316965, 0x314c5c], // gabled cottage
  [0xfff4dd, 0x985435, 0x394a51], // terrace villa
  [0xb05241, 0xf8cf89, 0x293848], // twin gables
  [0x467d78, 0xffcb73, 0xa34430], // veranda
  [0xd8dada, 0x325268, 0x274758], // split roof
];
function crown(style) {
  const [wall, accent, roof] = designs[style - 2];
  return miniature("crown-home-" + style, (p) => {
    const box = (...args) => p("block", ...args);
    function gable(x, z, w, h, d) {
      p("gable", wall, x, 0, z, w, h, d);
      const angle = Math.atan2(h, w / 2),
        span = Math.hypot(h, w / 2) + 0.19;
      for (const s of [-1, 1]) {
        const blade = (color, y, at, t, depth) =>
          box(color, x + (s * w) / 4, y, at, span, t, depth, 0, 0, -s * angle);
        blade(roof, h / 2 + 0.04, z, 0.14, d + 0.36);
        blade(milk, h / 2 + 0.02, z + d / 2 + 0.19, 0.107, 0.05);
        for (let i = -3; i <= 3; i++)
          blade(slate, h / 2 + 0.117, z + (i * d) / 7, 0.02, 0.031);
      }
      p("tube", milk, x, 0.39 * h, z + d / 2, 0.39, 0.1, 0.39, Math.PI / 2);
      p(
        "tube",
        slate,
        x,
        0.39 * h,
        z + d / 2 + 0.055,
        0.25,
        0.055,
        0.25,
        Math.PI / 2,
      );
    }
    if (style === 2 || style === 5) {
      gable(0, -0.2, 3.8, style === 2 ? 1.26 : 0.72, 3.34);
      box(brick, 1.17, 0.73, -0.86, 0.44, 1.51, 0.45);
      box(slate, 1.17, 1.49, -0.86, 0.56, 0.12, 0.57);
      if (style === 2) gable(-0.82, 1.8, 1.28, 0.46, 0.79);
    } else if (style === 4) {
      for (const s of [-1, 1]) gable(s * 0.99, -0.2, 1.78, 1.02, 3.4);
    } else if (style === 3) {
      box(roof, 0, 0.04, -0.14, 4.06, 0.13, 3.71);
      for (const s of [-1, 1]) {
        box(milk, 0, 0.17, -0.14 + s * 1.79, 4.06, 0.25, 0.1);
        box(milk, s * 1.97, 0.17, -0.14, 0.11, 0.25, 3.65);
      }
      box(milk, 1, 0.36, -0.88, 1.56, 0.65, 1.39);
      box(accent, 1, 0.72, -0.88, 1.72, 0.13, 1.55);
      for (let i = -1; i <= 1; i++)
        box(0x295273, -0.95, 0.32, i * 0.86, 1.34, 0.08, 0.79, 0.18);
      for (let i = 0; i < 7; i++)
        box(wood, 0.26 + i * 0.26, 0.62, 0.9, 0.105, 0.1, 1.22);
      for (const x of [0.26, 1.82])
        for (const z of [0.32, 1.49]) box(wood, x, 0.32, z, 0.09, 0.62, 0.09);
    } else {
      for (const s of [-1, 1]) {
        const high = s === -1 ? 0.55 : 0.24;
        box(accent, s * 0.95, high * 0.5, -0.2, 1.9, high, 3.4);
        box(roof, s * 1.02, high + 0.03, -0.2, 2.19, 0.17, 3.88, 0, 0, 0.14);
        box(wood, s * 1.02, high - 0.05, 1.73, 2.2, 0.1, 0.1, 0, 0, 0.14);
      }
    }
  });
}

// Cache a reusable floor, then stack it without baking the floor count into the key.
function storey(style, upper, upgraded) {
  const [wall, accent, roof] = designs[style - 2];
  return miniature("home-" + [style, upper, upgraded].join("-"), (p) => {
    const box = (...args) => p("block", ...args);
    const modern = style === 3 || style === 6;
    box(wall, 0, 0.85, -0.2, 3.8, 1.7, 3.4);
    box(modern ? slate : milk, 0, 1.65, -0.2, 3.91, 0.1, 3.53);
    const win = (x, y, z, w) => {
      box(milk, x, y, z, w + 0.14, 1.03, 0.1);
      box(slate, x, y, z + 0.055, w, 0.89, 0.04);
      box(milk, x, y, z + 0.12, 0.045, 0.88, 0.04);
      box(milk, x, y - 0.5, z + 0.07, w + 0.23, 0.07, 0.19);
      if (!modern)
        for (const s of [-1, 1])
          box(accent, x + s * (w / 2 + 0.144), y, z + 0.07, 0.162, 0.96, 0.068);
      if (upgraded)
        box(accent, x, y + 0.58, z + 0.14, w + 0.3, 0.075, 0.39, 0.24);
    };
    if (upper) win(-0.82, 0.89, 1.54, 0.88);
    else {
      box(milk, -0.82, 0.71, 1.54, 0.93, 1.44, 0.13);
      box(style === 4 ? slate : accent, -0.82, 0.68, 1.63, 0.76, 1.36, 0.08);
      box(0x345365, -0.82, 0.97, 1.68, 0.52, 0.49, 0.05);
      box(0xffc452, -0.56, 0.59, 1.7, 0.08, 0.09, 0.055);
    }
    if (modern) {
      box(wood, 1, 0.83, 1.65, 1.7, 1.66, 0.45);
      for (let j = 0; j < 5; j++)
        box(accent, -1.81 + j * 0.092, 0.8, 1.63, 0.047, 1.61, 0.19);
      if (!upper) box(milk, 0.24, 1.62, 1.91, 3.61, 0.16, 0.65);
    }
    win(0.95, 0.89, modern ? 1.9 : 1.54, modern ? 1.34 : 0.93);
    for (const s of [-1, 1]) {
      for (const z of [-1, 0.55]) {
        box(milk, s * 1.91, 0.88, z, 0.1, 0.98, 0.82);
        box(slate, s * 1.96, 0.88, z, 0.05, 0.85, 0.71);
        box(milk, s * 2, 0.88, z, 0.04, 0.85, 0.05);
      }
      box(milk, s * 0.92, 0.87, -1.93, 1.13, 0.99, 0.09);
      box(slate, s * 0.92, 0.87, -1.99, 1, 0.87, 0.045);
    }
    if (style === 5 || upper) {
      box(wood, 0, 0.04, 1.94, 3.85, 0.1, 0.86);
      for (const x of [-1.77, 0.04, 1.77])
        box(milk, x, 0.81, 2.24, 0.105, 1.62, 0.105);
      box(roof, 0, 1.59, 1.99, 4.03, 0.14, 0.96, 0.16);
      for (let i = 0; i <= 16; i++) {
        if (!upper && i >= 3 && i <= 7) continue;
        box(milk, -1.76 + i * 0.22, 0.34, 2.27, 0.052, 0.65, 0.05);
      }
      for (const [x, w] of upper
        ? [[0, 3.66]]
        : [
            [-1.56, 0.46],
            [0.9, 1.78],
          ])
        box(milk, x, 0.67, 2.27, w, 0.072, 0.09);
    }
    if (!upper) {
      box(0x819861, 0, -0.135, 0, 4.85, 0.22, 4.84);
      box(0xc4b3a1, 0, -0.08, -0.2, 3.94, 0.16, 3.56);
      for (let i = 0; i < 3; i++)
        box(0xe5d4bd, -0.82, 0.012, 1.79 + i * 0.262, 0.92, 0.065, 0.226);
      if (modern) {
        for (const x of [-1.86, 1.94]) {
          p("taper", slate, x, 0.22, 2.12, 0.48, 0.45, 0.48);
          p("stone", 0x356f49, x, 0.75, 2.12, 0.58, 1.13, 0.58);
        }
        box(wood, 0.86, 0.28, 2.24, 1.27, 0.1, 0.35);
        for (const x of [0.39, 1.33])
          box(slate, x, 0.13, 2.24, 0.08, 0.26, 0.27);
      } else
        for (const x of style === 5
          ? [-1.89]
          : style === 4
            ? [0.43, 1.33]
            : [-1.83, 0.49, 1.42]) {
          box(wood, x, 0.16, 2.12, 0.68, 0.31, 0.52);
          for (let j = -1; j <= 1; j++) {
            p(
              "stone",
              j ? 0x468447 : 0x78a743,
              x + 0.21 * j,
              0.4,
              2.12,
              0.46,
              0.5,
              0.53,
            );
            p(
              "stone",
              j === 1 ? 0xffcd56 : 0xff8375,
              x + 0.21 * j,
              0.58,
              2.21,
              0.135,
              0.135,
              0.135,
            );
          }
        }
    }
  });
}
export function home(g, o, glass) {
  const modern = o.style === 3 || o.style === 6;
  for (let i = 0; i < o.floors; i++) {
    const floor = storey(o.style, i > 0, o.units[i].quality > 1);
    floor.position.y = 0.26 + i * 1.7;
    g.add(floor);
    const y = floor.position.y + 0.89;
    glass(0.95, y, modern ? 1.995 : 1.635, modern ? 1.29 : 0.88, 0.84);
    if (i) glass(-0.82, y, 1.635, 0.84, 0.84);
    for (const side of [-1, 1]) {
      glass(0.92 * side, y, -2.02, 0.96, 0.81);
      for (const z of [-1, 0.55]) glass(1.99 * side, y, z, 0.03, 0.8, 0.68);
    }
  }
  const cap = crown(o.style);
  cap.position.y = 0.26 + o.floors * 1.7;
  g.add(cap);
}

// Keep garden geometry independent of the number of storeys. Each lot
// reuses a small set of baked meshes even when a street has many houses.
export function garden(g, o, w, d) {
  const seed = Math.abs(Math.round(31 * o.x + 47 * o.z) + 19 * (o.style || 0));
  const fenced = seed % 5 < 2;
  const compact = w < 2;
  const k = compact ? 0.33 : Math.min(1, w / 4, d / 4);
  const yard = miniature(
    "garden:" + [w, d, fenced, seed % 3].join("/"),
    (part) => {
      const box = (...a) => part("block", ...a);
      const bush = (x, z, size) => {
        part("stone", 0x28624b, x, 0.26 * size, z, size, 0.67 * size, size);
        part(
          "stone",
          0x76a64e,
          x + 0.08 * size,
          0.42 * size,
          z,
          0.78 * size,
          0.62 * size,
          0.74 * size,
        );
      };
      const edge = w / 2 - 0.11 * k;
      if (fenced) {
        const rail = (x, z, width, depth) =>
          box(
            seed % 3 === 0 ? wood : milk,
            x,
            0.34 * k,
            z,
            width,
            0.09 * k,
            depth,
          );
        if (compact) {
          for (let i = 0; i < 5; i++)
            box(milk, 0.05 + 0.1 * i, 0.115, d / 2 - 0.035, 0.043, 0.23, 0.045);
          rail(0.25, d / 2 - 0.035, 0.44, 0.052);
        }
        const n = Math.ceil(w / (0.33 * k));
        for (let i = 0; i <= n; i++)
          box(
            milk,
            -edge + (2 * edge * i) / n,
            0.29 * k,
            -d / 2 + 0.1 * k,
            0.14 * k,
            0.58 * k,
            0.115 * k,
          );
        rail(0, -d / 2 + 0.1 * k, 2 * edge, 0.09 * k);
        for (const side of [-1, 1]) {
          const length = Math.min(d - 0.24 * k, 4 * k);
          rail(side * edge, -d / 2 + 0.1 * k + length / 2, 0.08 * k, length);
          for (let i = 1; i <= 4; i++)
            box(
              milk,
              side * edge,
              0.26 * k,
              -d / 2 + 0.1 * k + (length * i) / 4,
              0.12 * k,
              0.52 * k,
              0.12 * k,
            );
        }
      }
      if (compact) {
        box([0x82a956, 0x76a353, 0x8eb760][seed % 3], 0, 0.012, 0, w, 0.03, d);
        bush(0.326, d / 2 - 0.138, 0.23);
        if (d > 2) {
          const back = -d / 2 + 0.45;
          box(0xb67a52, 0, 0.047, back, 0.76, 0.05, 0.58);
          for (let i = 0; i < 5; i++)
            box(0xe7b481, 0, 0.075, back - 0.24 + i * 0.12, 0.75, 0.014, 0.018);
          part("tube", wood, -0.21, 0.32, back, 0.08, 0.6, 0.08);
          part(
            "stone",
            seed % 3 ? 0x438244 : 0xd98b40,
            -0.21,
            0.64,
            back,
            0.54,
            0.67,
            0.55,
          );
          bush(0.24, back + 0.18, 0.37);
          if (d >= 5 && seed % 3 === 1) {
            // A shaded picnic table and stepping stones.
            const z = back + 1.12;
            part("tube", milk, 0, 0.23, z, 0.45, 0.065, 0.45);
            part("tube", wood, 0, 0.34, z, 0.048, 0.65, 0.048);
            part("taper", 0xf2ae3f, 0, 0.69, z, 0.78, 0.16, 0.78);
            for (const side of [-1, 1])
              box(wood, 0, 0.13, z + side * 0.3, 0.49, 0.17, 0.12);
            for (let i = 0; i < (d >= 7 ? 6 : 2); i++)
              box(
                milk,
                0.11 * Math.cos(i * 3),
                0.04,
                z + 0.65 + i * 0.39,
                0.3,
                0.036,
                0.26,
              );
          } else if (d >= 5 && seed % 3 === 2) {
            const length = d >= 7 ? 1.68 : 1.08;
            if (d >= 7) {
              const z = back + 3.24;
              for (let i = -1; i <= 1; i++)
                box(milk, -0.17, 0.052, z + i * 0.35, 0.26, 0.052, 0.28);
              for (const i of [-1, 1]) bush(0.24, z + i * 0.38, 0.33);
              part("tube", wood, 0.22, 0.42, z, 0.061, 0.78, 0.061);
              part("stone", 0x498251, 0.22, 0.85, z, 0.51, 0.83, 0.51);
            }
            for (const x of [-0.14, 0.14])
              part("tube", slate, x, 0.182, back + 0.7, 0.029, 0.21, 0.029);
            box(milk, 0, 0.06, back + 0.68 + length / 2, 0.67, 0.09, length);
            box(
              0x45acc8,
              0,
              0.114,
              back + 0.68 + length / 2,
              0.56,
              0.027,
              length - 0.13,
            );
            for (const side of [-1, 1])
              bush(0.27 * side, back + 0.98 + length, 0.32);
          } else if (d >= 5) {
            for (let i = 0; i < (d >= 7 ? 5 : 2); i++) {
              const z = back + 0.72 + i * 0.55;
              box(0x925332, 0.17, 0.062, z, 0.43, 0.08, 0.43);
              for (const x of [0.08, 0.26]) bush(x, z, 0.2);
              box(0xdbc7a7, -0.2, 0.043, z, 0.25, 0.034, 0.36);
            }
          }
        }
      } else {
        for (const side of [-1, 1])
          bush(side * (w / 2 - 0.42 * k), -d / 2 + 0.48 * k, 0.7 * k);
      }
    },
  );
  yard.name = fenced ? "Picket garden" : "Open garden";
  g.add(yard);
}

// One-cell frontages have a dedicated floor plan instead of stretching a
// five-metre villa to the full depth of a narrow lot.
export function cottage(g, o, d, glass) {
  const style = o.style || 0;
  const [wall, accent, roof] = [
    [0xd3c9b8, 0x54483e, 0x605550],
    [0xa9b2ae, 0x39484a, 0x42494d],
    [0xb78b73, 0x544840, 0x49474a],
    [0xe0dbce, 0x70513e, 0x585f61],
    [0xb6a795, 0x485652, 0x764f42],
    [0xccc6ba, 0x594b43, 0x41494e],
    [0xbcbab2, 0x39454a, 0x52585b],
  ][style];
  const deep = d > 2;
  const length = deep
    ? [1.28, 1.32, 1.04, 1.38, 1.22, 1.16, 1.34][style]
    : 0.59;
  const front = d / 2 - (deep ? 0.54 : 0.29),
    mid = front - length / 2;
  const width = [0.76, 0.83, 0.75, 0.79, 0.84, 0.78, 0.8][style];
  const height = [0.64, 0.76, 0.71, 0.8, 0.7, 0.65, 0.74][style];
  const roofLine = 0.095 + height * o.floors;
  const body = miniature(
    "cottage:" + [style, d, o.floors, o.level || 1].join("/"),
    (part) => {
      const box = (...a) => part("block", ...a);
      box(0xb9ac92, 0, 0.071, mid, width + 0.04, 0.1, length + 0.04);
      box(
        wall,
        0,
        (roofLine + 0.095) / 2,
        mid,
        width,
        roofLine - 0.095,
        length,
      );
      box(milk, -0.17, 0.34, front + 0.019, 0.256, 0.5, 0.046);
      box(accent, -0.17, 0.33, front + 0.047, 0.209, 0.47, 0.024);
      box(0xffbd4b, -0.103, 0.31, front + 0.067, 0.031, 0.031, 0.025);
      box(0xd8c8ae, -0.17, 0.075, front + 0.13, 0.33, 0.094, 0.23);
      if (deep) box(0xf6e5c9, -0.17, 0.048, front + 0.38, 0.29, 0.04, 0.31);
      const porch = style % 2 === 0;
      box(
        roof,
        porch ? 0 : -0.17,
        0.614,
        front + 0.11,
        porch ? width + 0.045 : 0.34,
        0.045,
        0.22,
        0.12,
      );
      if (porch)
        for (const x of [-0.33, 0.33])
          box(milk, x, 0.35, front + 0.19, 0.037, 0.54, 0.037);
      for (let i = 0; i < o.floors; i++) {
        const y = 0.095 + (i + 0.52) * height;
        box(
          milk,
          0,
          0.095 + (i + 1) * height,
          mid,
          width + 0.04,
          0.046,
          length + 0.035,
        );
        for (const x of i ? [-0.17, 0.17] : [0.17]) {
          box(slate, x, y, front + 0.062, 0.015, 0.265, 0.014);
          box(slate, x, y + 0.047, front + 0.062, 0.215, 0.014, 0.014);
          box(milk, x, y, front + 0.021, 0.263, 0.305, 0.044);
          box(accent, x, y - 0.155, front + 0.055, 0.292, 0.035, 0.075);
        }
        for (const sign of [-1, 1])
          for (const z of deep ? [mid - 0.29, mid + 0.29] : [mid]) {
            box(milk, (sign * width) / 2, y, z, 0.04, 0.32, 0.258);
            box(slate, sign * (width / 2 + 0.022), y, z, 0.016, 0.265, 0.208);
          }
      }
      // Timber entrance screen at level two, planted balconies at three.
      if (o.level >= 2) {
        for (const x of [-0.31, -0.275, -0.24])
          box(0x825941, x, 0.34, front + 0.125, 0.019, 0.49, 0.026);
        box(slate, 0.17, 0.57, front + 0.079, 0.32, 0.027, 0.15);
      }
      if (o.level >= 3)
        for (let i = 0; i < o.floors; i++) {
          const y = 0.095 + (i + 0.52) * height - 0.17;
          const x = i ? 0 : 0.17, span = i ? 0.68 : 0.31;
          box(0x695b52, x, y, front + 0.118, span, 0.08, 0.128);
          box(0x496d43, x, y + 0.06, front + 0.125, span * 0.93, 0.075, 0.095);
        }
      if (style === 3 || style === 6) {
        const tilt = style === 6 ? 0.18 : 0;
        box(
          roof,
          0,
          roofLine + 0.09,
          mid,
          width + 0.092,
          0.086,
          length + 0.093,
          0,
          0,
          tilt,
        );
        if (!tilt)
          for (const x of [-0.17, 0.17])
            box(0x366688, x, roofLine + 0.18, mid, 0.31, 0.045, 0.424, 0.17);
      } else {
        const rise = style === 2 ? 0.29 : style === 5 ? 0.16 : 0.23;
        const pitch = Math.atan2(rise, width / 2);
        part("gable", wall, 0, roofLine, mid, width, rise, length);
        for (const sign of [-1, 1]) {
          const blade = (color, y, z, h, l) =>
            box(
              color,
              (sign * width) / 4,
              y,
              z,
              Math.hypot(width / 2, rise) + 0.088,
              h,
              l,
              0,
              0,
              -sign * pitch,
            );
          blade(roof, roofLine + rise / 2 + 0.027, mid, 0.058, length + 0.103);
          blade(milk, roofLine + rise / 2 + 0.017, front + 0.057, 0.046, 0.018);
        }
        for (const y of [0.064, 0.093])
          box(slate, 0, roofLine + y, front + 0.014, 0.119, 0.016, 0.024);
        for (const sign of [-1, 1])
          box(slate, sign * (width / 2 + 0.02), roofLine, mid, 0.04, 0.04, length + 0.08);
        if (style !== 5) {
          box(brick, 0.212, roofLine + 0.23, mid - 0.128, 0.128, 0.46, 0.129);
          box(slate, 0.212, roofLine + 0.47, mid - 0.128, 0.162, 0.045, 0.162);
        }
      }
    },
  );
  body.name = "Cottage";
  g.add(body);
  for (let i = 0; i < o.floors; i++)
    for (const x of i ? [-0.17, 0.17] : [0.17])
      glass(x, 0.095 + (i + 0.52) * height, front + 0.05, 0.214, 0.25);
}

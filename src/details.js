import { miniature } from "./miniatures.js";
const dark = 0x273c4b,
  white = 0xfff5df,
  teal = 0x1a8176,
  steel = 0x86a4ad,
  wood = 0xa96240,
  gold = 0xffbd43,
  sides = [-1, 1],
  half = Math.PI / 2;
const glyphs = {
  P: ["111", "101", "111", "100", "100"],
  M: ["10001", "11011", "10101", "10001", "10001"],
  B: ["110", "101", "110", "101", "110"],
  R: ["110", "101", "110", "101", "101"],
  H: ["101", "101", "111", "101", "101"],
  F: ["111", "100", "111", "100", "100"],
};
function badge(p, x, y, z, letter, color, size = 0.68) {
  p("soft", color, x, y, z, size, size, 0.105);
  const grid = glyphs[letter],
    step = size / 7;
  grid.forEach((row, i) =>
    [...row].forEach((v, j) => {
      if (v === "1")
        p(
          "block",
          white,
          x + (j - (row.length - 1) / 2) * step,
          y + (2 - i) * step,
          z + 0.061,
          step * 1.02,
          step * 1.02,
          0.021,
        );
    }),
  );
}
function flowers(p, x, y, z, n = 6) {
  p("block", wood, x, y, z, 0.2 * n, 0.22, 0.34);
  for (let i = 0; i < n; i++) {
    const u = x + (i - n / 2 + 0.5) * 0.195;
    p("stone", i % 2 ? 0x3c8955 : 0x589940, u, y + 0.18, z, 0.38, 0.31, 0.42);
    p(
      "stone",
      [0xf9bf4d, 0xff7354, 0xfff9d6][i % 3],
      u,
      y + 0.31,
      z + 0.08,
      0.16,
      0.14,
      0.14,
    );
  }
}
function fan(p, x, y, z) {
  p("block", 0xd1d5ce, x, y, z, 0.91, 0.42, 0.81);
  p("tube", dark, x, y + 0.22, z, 0.63, 0.05, 0.63);
  for (let i = 0; i < 4; i++)
    p("block", steel, x, y + 0.25, z, 0.58, 0.022, 0.042, 0, i * 0.785);
}
export function dress(g, o) {
  const t = o.type;
  if (["flat", "store"].includes(t)) return;
  const detail = miniature("lot:" + t, (p) => {
    switch (t) {
      case "trafficPost":
      case "trafficHQ": {
        const large=t==="trafficHQ", w=large?2.74:0.94, h=large?2.1:1.21;
        p("block",steel,0,-0.44,0,w,1,w);
        p("block",0xf3eee1,0,h/2,0,w*0.87,h,w*0.87);
        p("block",0x30536a,0,h*0.65,0,w*0.89,h*0.38,w*0.89);
        p("block",0x173655,0,h,0,w,0.15,w);
        p("block",gold,0,h-0.1,0,w,0.05,w);
        for (const side of sides) {
          p("block",white,side*w*0.38,h*0.65,0,0.055,h*0.4,w*0.91);
          p("soft",side>0?0x236ade:0xc33928,side*0.12,h+0.14,0,0.22,0.13,0.16);
        }
        p("block",dark,0,h*0.39,w*0.45,0.37,h*0.76,0.05);
        badge(p,0,h*0.86,w*0.46,"P",0x245692,large?0.57:0.3);
        if (large) {
          fan(p,-0.72,h+0.29,-0.72);
          p("tube",steel,0.91,h+0.65,-0.8,0.06,1.4,0.06);
          for (const side of sides) flowers(p,side*0.85,0.2,1.29,4);
        }
        break;
      }
      case "hall":
      case "purifier": {
        const hall = t === "hall", trim = hall ? 0xaa6242 : 0x337e7c;
        p("block", 0xaaa9a0, 0, -0.48, 0, 4, 1.1, 3);
        p("block", hall ? 0xe7cfac : 0xb0bfc0, 0, 0.84, -0.2, 3.6, 1.6, 2.2);
        p("block", dark, 0, 0.79, 0.91, 3.26, 1.37, 0.04);
        p("block", trim, 0, 1.66, -0.1, 3.86, 0.16, 2.62);
        for (const side of sides) {
          p("block", 0x6095aa, side*0.21, 0.7, 0.95, 0.38, 1.23, 0.05);
          if (hall) {
            for (let i=0; i<3; i++)
              p("block", 0x568294, side*(0.65+i*0.38), 0.86, 0.95, 0.33, 1.06, 0.04);
            flowers(p, side*1.12, 0.2, 1.24, 6);
            p("block", wood, side*0.5, 0.86, 1.15, 0.1, 1.58, 0.1);
          } else {
            fan(p, side*0.91, 1.94, -0.2);
            for (let i=0; i<9; i++)
              p("block", steel, side*1.04, 0.29+i*0.127, 0.97, 0.96, 0.064, 0.12);
          }
        }
        if (hall) {
          p("block", 0x497687, 0, 1.92, -0.25, 2.9, 0.4, 1.2);
          p("block", dark, 0, 2.16, -0.25, 3.15, 0.11, 1.45);
          badge(p, 0, 1.67, 1.24, "H", trim, 0.54);
        }
        break;
      }
      case "park":
        for (const x of sides) {
          flowers(p, x * 1.87, 0.22, 3.13, 9);
          flowers(p, x * 1.66, 0.22, -3.16, 7);
          for (const z of [-0.6, 1.4]) {
            p("tube", dark, x * 3.13, 0.49, z, 0.1, 0.87, 0.1);
            p("oval", 0xffe49a, x * 3.13, 0.96, z, 0.27, 0.34, 0.27);
            p("taper", dark, x * 3.13, 1.16, z, 0.36, 0.12, 0.36);
          }
        }
        p("ring", white, 0, 0.5, -0.3, 1.67, 1.67, 1.2, half);
        p("taper", 0xdbd4c3, 0, 1.05, -0.3, 0.72, 0.18, 0.72, Math.PI);
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 8; j++) {
            const d = 0.07 + j * 0.074;
            p(
              "stone",
              j % 3 ? 0x5eccea : 0xd9faff,
              Math.cos(i * 0.785) * d,
              1.13 + 0.49 * Math.sin(j * 0.46) - j * j * 0.009,
              -0.3 + Math.sin(i * 0.785) * d,
              0.082,
              0.15,
              0.082,
            );
          }
        break;
      case "parking":
        for (const side of sides) {
          p("block", 0xd2cdc2, side * 2.42, 0.13, 0, 0.14, 0.22, 3.37);
          p("tube", dark, side * 2.3, 0.81, -1.5, 0.075, 1.55, 0.075);
          badge(p, side * 2.3, 1.55, -1.5, "P", 0x216ab5, 0.54);
        }
        for (let i = 0; i < 4; i++)
          p("block", gold, (i - 1.5) * 1.15, 0.15, -1.18, 0.75, 0.15, 0.19);
        break;
      case "busstand":
      case "busstop":
      case "metro":
      case "rail": {
        const rail = t === "rail",
          bus = t.startsWith("bus"),
          x = rail ? 2.12 : bus ? (t === "busstand" ? 1.73 : 0.78) : 1.24;
        const z = rail ? 1.36 : bus ? 0.43 : 1;
        p("tube", dark, x, 1.28, z, 0.09, 2.56, 0.09);
        badge(
          p,
          x,
          2.52,
          z,
          bus ? "B" : rail ? "R" : "M",
          bus ? 0xce660e : rail ? 0x315898 : teal,
          0.63,
        );
        if (t !== "busstop") {
          p("block", dark, -x, 0.71, z, 0.43, 1.32, 0.35);
          p("block", 0x5fdaca, -x, 1, z + 0.18, 0.316, 0.33, 0.03);
          p("block", gold, -x, 0.57, z + 0.18, 0.23, 0.05, 0.024);
        }
        break;
      }
      case "water":
        for (const s of sides) {
          p("block", dark, s * 0.85, 1.36, 0, 0.105, 0.1, 2.8, s * 0.91);
          p("block", dark, 0, 1.36, s * 0.85, 2.8, 0.1, 0.105, 0, 0, s * 0.91);
          p("ring", steel, 0, 3.48 + s * 0.81, 0, 3.01, 3.01, 1, half);
          p("tube", white, s * 0.24, 2.63, 1.39, 0.055, 3.14, 0.055);
        }
        for (let i = 0; i < 10; i++)
          p("block", dark, 0, 1.26 + i * 0.31, 1.405, 0.54, 0.049, 0.058);
        break;
      case "factory":
        for (const x of [-2, 0, 2]) {
          p("tube", dark, x, 6.22, -1.55, 0.62, 0.05, 0.62);
          for (let i = 0; i < 3; i++)
            p("ring", steel, x, 3.84 + i * 0.52, -1.55, 0.85, 0.85, 0.6, half);
          p("block", steel, x, 3.83, 0.94, 1.56, 0.88, 1.91);
          p("block", 0x31566c, x, 4.33, 0.94, 1.52, 0.14, 1.85, 0.14);
        }
        for (let i = 0; i < 10; i++)
          p(
            "block",
            i % 2 ? dark : gold,
            2.1 + i * 0.17,
            0.23,
            2.72,
            0.17,
            0.36,
            0.19,
          );
        break;
      case "company":
        for (const s of sides)
          for (const x of [-2.61, -0.78, 0.78, 2.61])
            p("block", 0x9dd7d2, x, 5, s * 2.46, 0.088, 10, 0.122);
        for (const x of [-2, 2]) fan(p, x, 10.26, -1.75);
        break;
      case "bank":
        for (let i = 0; i < 3; i++)
          p(
            "block",
            0xdad7c9,
            0,
            0.08 + i * 0.087,
            1.85 - i * 0.15,
            2.3 - i * 0.24,
            0.15,
            0.29,
          );
        for (let i = -4; i <= 4; i++)
          p("block", white, i * 0.51, 2.74, 1.92, 0.21, 0.15, 0.17);
        fan(p, 1.68, 3.96, -1.16);
        break;
      case "university":
      case "school":
      case "clinic": {
        const u = t === "university",
          h = u ? 4.36 : 3.48,
          x = u ? 3.51 : 2,
          z = u ? 1.94 : 1.83;
        if (t === "clinic") badge(p, 1.84, 2.54, 1.74, "H", 0xd34a49);
        if (!u) flowers(p, -1.8, 0.2, 2.08, 5);
        for (const s of sides) {
          p("tube", steel, s * x, h / 2, z, 0.072, h, 0.072);
          p("oval", gold, s * x, h, z, 0.156, 0.156, 0.156);
          p(
            "block",
            u ? 0x237977 : 0xe59528,
            s * x - s * 0.288,
            h - 0.38,
            z,
            0.59,
            0.54,
            0.064,
          );
          p("block", white, s * x - s * 0.288, h - 0.46, z, 0.61, 0.079, 0.078);
        }
        if (u) {
          for (const s of sides)
            for (let i = 0; i < 3; i++)
              p(
                "block",
                0x468797,
                s * 2.13,
                4.38,
                -1.6 + i * 0.81,
                2.32,
                0.1,
                0.74,
                0.18,
              );
        } else fan(p, 1.61, 3.68, -1.21);
        break;
      }
      case "firehouse":
      case "pump":
        for (const s of sides)
          for (let i = 0; i < 6; i++)
            p(
              "block",
              0x9eaeb0,
              s * 1.31,
              0.25 + i * 0.198,
              1.61,
              1.21,
              0.176,
              0.06,
            );
        if (t === "firehouse") badge(p, -1.51, 2.19, 1.51, "F", 0xc02729);
        else fan(p, -1.45, 2.03, -0.85);
        break;
      case "security":
      case "lamp":
        for (let i = 0; i < 3; i++)
          p(
            "tube",
            i === 1 ? gold : dark,
            0,
            0.18 + i * 0.13,
            0,
            0.24,
            0.125,
            0.24,
          );
        if (t === "security")
          p("oval", 0xff5742, -0.73, 2.22, 0.68, 0.21, 0.28, 0.21);
        else p("block", 0x204772, 0, 3.06, 0.37, 0.52, 0.07, 0.69, 0.28);
        break;
      case "graveyard":
      case "landfill":
      case "recycling":
        if (t === "graveyard") {
          for (let i = 0; i < 6; i++)
            p("block", 0xe8d9b4, 0, 0.088, 2.12 - i * 0.764, 0.73, 0.063, 0.68);
          for (const x of [-1.5, 1.5]) flowers(p, x, 0.24, 2.2);
        } else {
          for (const x of sides) {
            p("tube", dark, x * 1.47, 0.52, 1.34, 0.14, 1, 0.14);
            p("tube", gold, x * 1.47, 0.84, 1.34, 0.147, 0.18, 0.147);
          }
        }
        break;
      case "solar":
        for (const z of [-0.92, 0.92])
          for (const s of sides)
            for (let i = -2; i <= 2; i++)
              p(
                "block",
                steel,
                s * 1.16 + i * 0.35,
                1.13,
                z + 0.05,
                0.022,
                0.023,
                1.48,
                0.38,
              );
        break;
      case "bench":
        for (const x of sides) {
          p("block", dark, x * 0.62, 0.693, -0.04, 0.056, 0.058, 0.5);
          p("tube", dark, x * 0.62, 0.552, 0.16, 0.055, 0.314, 0.055);
        }
        break;
      case "tree":
        for (let i = 0; i < 9; i++)
          p(
            "stone",
            i % 2 ? 0x39703e : 0x6c993f,
            0.39 * Math.sin(i * 0.698),
            0.128,
            0.39 * Math.cos(i * 0.698),
            0.39,
            0.33,
            0.36,
          );
        break;
      case "fence":
        for (const x of [-1.39, 0, 1.39]) {
          p("block", 0xe4d4bd, x, 0.48, 0, 0.18, 0.96, 0.158);
          p("taper", wood, x, 1, 0, 0.24, 0.147, 0.239);
        }
        break;
    }
  });
  g.add(detail);
}

export function facade(g, o) {
  const apt = o.roomsPerFloor === 5,
    levels = o.floors;
  const m = miniature(["front", apt, levels].join(), (p) => {
    for (let i = 0; i < levels; i++) {
      if (apt) {
        const y = i * 1.8;
        for (const x of [-1.57, 1.57]) {
          p("block", teal, x, y + 1.53, 2.147, 1.29, 0.085, 0.41);
          flowers(p, x, y + 0.365, 2.16, 5);
        }
        for (const s of sides)
          p("block", white, s * 2.221, y + 1.61, -0.07, 0.19, 0.125, 3.22);
      } else {
        flowers(p, 0.91, 0.76 + i * 1.7, 2, 5);
        for (const s of sides)
          p(
            "block",
            dark,
            0.912 + s * 0.57,
            1.17 + i * 1.7,
            1.876,
            0.164,
            0.822,
            0.098,
          );
      }
    }
    if (apt) {
      const top = levels * 1.8;
      for (let i = -2; i <= 2; i++)
        for (const x of [-0.8, 0.7])
          p(
            "block",
            steel,
            x + i * 0.23,
            top + 0.384,
            1,
            0.019,
            0.013,
            1.27,
            0.14,
          );
      for (let i = 0; i < 3; i++)
        p("tube", dark, 1.1, top + 0.21 + i * 0.27, -0.9, 0.94, 0.047, 0.94);
    } else {
      p("block", dark, -0.92, 1.75, 2.015, 1.45, 0.125, 0.67);
      for (const x of [-1.47, -0.37])
        p("block", white, x, 0.994, 2.226, 0.097, 1.52, 0.097);
    }
  });
  g.add(m);
}

export function vehicleTrim(kind) {
  const car = kind === "car",
    police = kind === "security",
    bus = kind === "Bus",
    rail = ["Subway", "Rail"].includes(kind);
  const length = car ? 2 : bus ? 3.45 : rail ? 4.15 : police ? 2.28 : 3.16;
  return miniature("trim:" + kind, (p) => {
    const x = car ? 0.49 : rail || bus ? 0.558 : 0.631;
    for (const s of sides) {
      if (rail || bus) {
        for (const z of [-0.32, 0.32]) {
          p("block", dark, x * s, 0.68, z * length, 0.04, 0.966, 0.466);
          p(
            "block",
            0x90bfce,
            x * s + s * 0.022,
            0.859,
            z * length,
            0.025,
            0.47,
            0.348,
          );
          p(
            "block",
            gold,
            x * s + s * 0.027,
            0.367,
            z * length,
            0.021,
            0.039,
            0.33,
          );
        }
        p("block", white, x * s, 0.463, 0, 0.03, 0.083, length * 0.46);
        p("block", dark, s * 0.485, 0.85, length / 2, 0.073, 0.5, 0.076);
        p(
          "block",
          0x37404b,
          s * 0.192,
          0.639,
          length / 2 + 0.03,
          0.318,
          0.027,
          0.027,
          0,
          0,
          -0.24,
        );
      } else {
        const z = car ? 0.31 : police ? 0.66 : 1.32;
        p(
          "soft",
          dark,
          (x + 0.075) * s,
          car ? 0.77 : 1.026,
          z,
          0.173,
          0.12,
          0.094,
        );
        p(
          "block",
          steel,
          (x + 0.08) * s,
          car ? 0.78 : 1.04,
          z - 0.055,
          0.103,
          0.054,
          0.025,
        );
        if (!car) {
          for (let i = -2; i <= 2; i++)
            p(
              "block",
              i % 2 ? white : police ? 0x3666b2 : gold,
              x * s,
              0.743,
              -0.535 + i * 0.19,
              0.031,
              0.125,
              0.184,
            );
          p(
            "block",
            dark,
            x * s,
            1.016,
            police ? 0.16 : 0.78,
            0.03,
            0.37,
            0.065,
          );
          if (kind === "firehouse")
            for (let i = 0; i < 6; i++)
              p(
                "block",
                0x526771,
                s * 0.638,
                0.873 + i * 0.084,
                -0.55,
                0.038,
                0.02,
                1.28,
              );
          if (kind === "waste")
            for (let i = -2; i <= 2; i++)
              p(
                "block",
                0x1a734d,
                s * 0.635,
                1.07,
                -0.54 + i * 0.343,
                0.055,
                0.593,
                0.068,
              );
        } else {
          p("block", steel, s * 0.51, 0.565, -0.32, 0.028, 0.035, 0.163);
          p("block", dark, s * 0.51, 0.49, -0.153, 0.027, 0.32, 0.021);
          p("block", dark, s * 0.5, 1.01, -0.15, 0.035, 0.033, 0.926);
        }
      }
    }
    if (rail || bus) {
      for (let i = -3; i <= 3; i++)
        p("block", dark, 0, 1.373, -0.3 + 0.13 * i, 0.679, 0.032, 0.058);
      for (const z of [-1.18, 0.72])
        p("tube", dark, 0, 1.287, z, 0.441, 0.09, 0.441);
      if (rail)
        for (const s of sides)
          p(
            "block",
            steel,
            0,
            1.49,
            1.16 + s * 0.203,
            0.09,
            0.082,
            0.616,
            -s * 0.739,
          );
    } else {
      p(
        "block",
        white,
        0,
        car ? 0.35 : 0.41,
        length * 0.5 + 0.082,
        0.33,
        0.101,
        0.024,
      );
      for (let i = 0; i < 3; i++)
        p(
          "block",
          steel,
          0,
          (car ? 0.411 : 0.564) + i * 0.056,
          length * 0.5 + 0.045,
          0.437,
          0.018,
          0.022,
        );
    }
  });
}

// Local +X is the direction of travel. All highway vehicles share two trim batches.
export function motorwayTrim(truck) {
  return miniature(truck ? "lorry" : "saloon", (part) => {
    const panel = (...args) => part("block", ...args);
    const silver = 0xbacbd3,
      ink = 0x1e3141;
    if (truck) {
      panel(0xe8e7da, -0.46, 0.96, 0, 1.91, 0.91, 0.91);
      panel(silver, -0.46, 1.42, 0, 1.94, 0.055, 0.94);
      panel(ink, 0.54, 0.86, 0, 0.09, 0.59, 0.84);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 8; i++)
          panel(
            silver,
            -1.33 + i * 0.25,
            0.96,
            side * 0.46,
            0.035,
            0.84,
            0.025,
          );
        panel(0x277894, -0.46, 0.75, side * 0.475, 1.91, 0.17, 0.018);
        panel(silver, -1.43, 0.95, side * 0.25, 0.036, 0.83, 0.035);
      }
    } else {
      panel(ink, -0.11, 0.887, 0, 0.52, 0.018, 0.55);
    }
    for (const side of [-1, 1]) {
      panel(
        ink,
        truck ? 1.33 : 0.26,
        0.65,
        side * (truck ? 0.49 : 0.455),
        0.105,
        0.09,
        0.14,
      );
      panel(
        ink,
        truck ? 0.91 : -0.15,
        truck ? 0.83 : 0.68,
        side * (truck ? 0.413 : 0.37),
        0.066,
        truck ? 0.51 : 0.35,
        0.028,
      );
      for (const x of [-1, 1])
        part(
          "tube",
          silver,
          x * (truck ? 1 : 0.53),
          0.15,
          side * 0.465,
          0.166,
          0.016,
          0.166,
          Math.PI / 2,
        );
    }
    panel(ink, truck ? 1.46 : 0.89, 0.39, 0, 0.03, 0.14, 0.39);
    panel(0xffe7b1, truck ? -1.465 : -0.896, 0.38, 0, 0.02, 0.1, 0.26);
  });
}

export function flowerRing() {
  return miniature("flowerRing", (part) => {
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18;
      const x = 1.96 * Math.sin(a),
        z = 1.96 * Math.cos(a);
      part("stone", i % 2 ? 0x669641 : 0x39764a, x, 0.18, z, 0.46, 0.38, 0.46);
      part(
        "stone",
        [0xff9256, 0xfff5cd, 0xe45a72][Math.floor(i / 3) % 3],
        x,
        0.36,
        z,
        0.21,
        0.18,
        0.21,
      );
    }
  });
}

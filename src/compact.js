import { foundationTiles } from "./paving.js";
import { miniature } from "./miniatures.js";
import { gardenTree } from "./trees.js";

const trim = 0xe6dfce,
  steel = 0x354149,
  stone = 0xb6aea0;

// Local +Z faces the street. Keep doors at human scale as the lot grows.
function assembly(parent, name, key, draw) {
  const mesh = miniature(name + ":" + key.join("/"), (p) => {
    draw((...a) => p("block", ...a), p);
  });
  mesh.name = name;
  mesh.userData.essential = true;
  parent.add(mesh);
  return mesh;
}

export function compactHome(parent, o, glass) {
  const { lotW: w, lotD: d, floors = 1 } = o;
  const seed = Math.abs(Math.round(o.x * 31 + o.z * 47) + 19 * (o.style || 0));
  const style = (o.style ?? seed) % 5;
  const [wall, roof] = [
    [0xbc8971, 0x494748],
    [0xd9d0bd, 0x815349],
    [0xadb8b3, 0x41474b],
    [0xa26c55, 0x584a43],
    [0xe1d8c9, 0x515961],
  ][style];
  const setback = Math.min(0.31, d * 0.16),
    front = d / 2 - setback;
  const rear = Math.min(1.12, d * 0.2),
    back = -d / 2 + rear;
  const length = front - back,
    main = Math.min(1.72, length);
  const top = 0.11 + floors * 0.79,
    span = w * 0.86;
  const fenced = seed % 5 < 2;
  const yard = assembly(
    parent,
    fenced ? "Picket garden" : "Open garden",
    [w, d],
    (box, p) => {
      foundationTiles(box, 0, (front + back) / 2, w * 0.98, length + 0.18, 0.047, true);
      box(0x808b4a, 0, 0, 0, w, 0.016, d);
      box(
        stone,
        -0.21 * w,
        0.046,
        d / 2 - setback / 2,
        0.32 * w,
        0.04,
        setback,
      );
      box(0xc6bba6, -0.21 * w, 0.078, front + 0.055, 0.37 * w, 0.06, 0.13);
      box(
        0x456038,
        0.21 * w,
        0.105,
        front + setback * 0.55,
        0.39 * w,
        0.15,
        setback * 0.65,
      );
      for (const x of [0.1, 0.23, 0.35])
        p(
          "stone",
          0x688749,
          x * w,
          0.18,
          front + setback * 0.55,
          0.18 * w,
          0.17,
          setback * 0.72,
        );
      if (fenced) {
        for (let i = 0; i <= 10; i++)
          box(
            trim,
            w * (i - 5) * 0.095,
            0.15,
            -d / 2 + 0.035,
            0.04,
            0.24,
            0.04,
          );
        box(trim, 0, 0.2, -d / 2 + 0.06, w, 0.04, 0.03);
      }
      if (d > 2) {
        for (let j = 0; j < 6; j++)
          box(
            0xa47e60,
            0.15 * w,
            0.065,
            back - (rear * (j + 0.5)) / 8,
            0.54 * w,
            0.06,
            rear * 0.112,
          );
        box(0x486338, 0.46 * w, 0.15, back - rear / 2, 0.065 * w, 0.24, rear);
      }
    },
  );
  if (d > 2)
    gardenTree(
      yard,
      -0.26 * w,
      back - rear * 0.52,
      Math.min(w * 0.225, rear * 0.39),
      0.94,
      seed,
    );

  assembly(parent, "Cottage", [w, d, style, floors], (box, p) => {
    const z = front - main / 2;
    box(wall, 0, top / 2, z, span, top, main);
    box(stone, 0, 0.085, z, span + 0.04, 0.12, main + 0.035);
    box(trim, 0, top, z, span + 0.07, 0.065, main + 0.065);
    if (style === 2 || style === 4) {
      const rise = 0.235 * w,
        half = main / 2 + 0.055;
      const pitch = Math.atan2(rise, main / 2);
      p("gable", wall, 0, top, z, main, rise, span, 0, Math.PI / 2);
      for (const side of [-1, 1]) {
        box(
          roof,
          0,
          top + rise - (half * Math.tan(pitch)) / 2,
          z + (side * half) / 2,
          span + 0.105,
          0.049,
          half / Math.cos(pitch),
          side * pitch,
        );
        box(steel, side * 0.44 * w, top / 2, front - 0.05, 0.032, top, 0.032);
      }
      box(roof, 0, top + rise, z, span + 0.11, 0.063, 0.065);
    } else {
      p("gable", wall, 0, top, z, span, 0.31 * w, main);
      const pitch = Math.atan(0.31 / 0.43);
      for (const side of [-1, 1]) {
        box(
          roof,
          side * 0.231 * w,
          top + 0.149 * w,
          z,
          0.58 * w,
          0.054,
          main + 0.115,
          0,
          0,
          -side * pitch,
        );
        box(
          trim,
          side * 0.231 * w,
          top + 0.125 * w,
          front + 0.055,
          0.58 * w,
          0.037,
          0.025,
          0,
          0,
          -side * pitch,
        );
        box(steel, side * 0.44 * w, top / 2, front - 0.05, 0.032, top, 0.032);
      }
      box(roof, 0, top + 0.31 * w, z, 0.075, 0.07, main + 0.12);
    }
    box(0x865b47, 0.25 * w, top + 0.27 * w, z - 0.16, 0.145, 0.38 * w, 0.17);
    box(stone, 0.25 * w, top + 0.46 * w, z - 0.16, 0.18, 0.064, 0.2);
    box(steel, -0.21 * w, 0.39, front + 0.02, 0.24 * w, 0.61, 0.05);
    box(roof, -0.21 * w, 0.736, front + 0.066, 0.41 * w, 0.047, 0.175);
    for (let i = 0; i < floors; i++) {
      for (const x of i ? [-0.21, 0.2] : [0.2]) {
        const y = 0.498 + i * 0.79;
        box(trim, x * w, y, front + 0.016, 0.329 * w, 0.394, 0.045);
        box(stone, x * w, y - 0.204, front + 0.04, 0.37 * w, 0.045, 0.095);
        box(trim, x * w, y, front + 0.056, 0.024, 0.36, 0.026);
      }
    }
  });
  for (let i = 0; i < floors; i++)
    for (const x of i ? [-0.21, 0.2] : [0.2])
      glass(
        x * w,
        0.498 + i * 0.79,
        front + 0.044,
        0.28 * w,
        0.32,
        0.015,
      ).userData.essential = true;
  if (length <= main) return;
  const run = length - main;
  assembly(parent, "Rear wing", [w, d, style, floors], (box) => {
    const z = back + run / 2,
      h = top - 0.095;
    box(wall, 0, h / 2, z, 0.79 * w, h, run);
    box(roof, 0, h, z, 0.84 * w, 0.06, run);
    for (const side of [-1, 1]) {
      box(stone, side * 0.41 * w, h + 0.046, z, 0.038, 0.075, run);
      for (let i = 0; i < floors; i++)
        for (let j = 0; j < Math.ceil(run); j++) {
          const y = 0.45 + i * 0.79,
            bay = run / Math.ceil(run);
          box(
            steel,
            side * 0.397 * w,
            y,
            back + (j + 0.5) * bay,
            0.022,
            0.38,
            bay * 0.61,
          );
        }
    }
    for (let i = 0; i < Math.ceil(run / 1.35); i++) {
      const center = back + (run * (i + 0.5)) / Math.ceil(run / 1.35);
      box(trim, 0, h + 0.06, center, w * 0.49, 0.07, 0.33);
      box(0x577784, 0, h + 0.102, center, w * 0.435, 0.025, 0.265);
    }
  });
}

// Share the outlet with the smoke animation, including on old one-unit plots.
export function workshopStack({ lotW: w, lotD: d }) {
  return { x: 0.29 * w, y: 2.04, z: -d / 2 + Math.min(0.49, 0.26 * d) };
}

export function compactWorkplace(parent, o, glass) {
  const { lotW: w, lotD: d } = o;
  const office = o.type === "company";
  const style = Math.floor(Math.abs(Math.sin(o.x * 12.9898 + o.z * 78.233) * 43758.5453)) % 4;
  const levels = office ? 2 + Math.floor(d / 3) + (o.level || 1) - 1 : 1;
  const top = office ? 0.09 + 0.76 * levels : 1.08;
  const apron = Math.min(office ? 0.27 : 0.52, d * 0.21);
  const front = d / 2 - apron,
    back = -d / 2 + Math.min(0.23, d * 0.09);
  const run = front - back,
    mid = (front + back) / 2;
  const bays = Math.ceil(run / 1.2),
    step = run / bays;
  const facade = [0xc3baac, 0x835c4b, 0x666c70, 0xd3d2c9][style];
  const span = w * 0.87;
  assembly(parent, "Forecourt", [w, d, office], (box, p) => {
    box(0x8d8d85, 0, -0.47, 0, w, 1.04, d);
    for (const s of [-1, 1]) {
      if (office) {
        box(
          stone,
          s * 0.34 * w,
          0.116,
          front + apron * 0.55,
          0.24 * w,
          0.14,
          apron * 0.58,
        );
        box(
          0x466342,
          s * 0.34 * w,
          0.206,
          front + apron * 0.55,
          0.207 * w,
          0.15,
          apron * 0.52,
        );
      } else {
        box(
          0xdcb869,
          s * 0.3 * w,
          0.055,
          front + apron * 0.5,
          0.024,
          0.008,
          apron * 0.91,
        );
        p(
          "tube",
          0xe6ae45,
          s * 0.327 * w,
          0.178,
          front + 0.121,
          0.05,
          0.25,
          0.05,
        );
        p(
          "tube",
          steel,
          s * 0.327 * w,
          0.24,
          front + 0.121,
          0.052,
          0.04,
          0.052,
        );
      }
    }
  });
  assembly(
    parent,
    office ? "Office" : "Workshop",
    [w, d, style, levels],
    (box, p) => {
      box(facade, 0, (top + 0.05) / 2, mid, span, top - 0.05, run);
      if (office) {
        for (let i = 0; i < levels; i++) {
          const y = 0.09 + 0.76 * i;
          box(
            style === 2 ? steel : trim,
            0,
            y + 0.735,
            mid,
            span + 0.09,
            0.065,
            run + 0.08,
          );
          for (const s of [-1, 1]) {
            box(steel, s * 0.437 * w, y + 0.39, mid, 0.026, 0.53, run * 0.96);
            for (let j = 0; j < bays; j++) {
              const z = back + step * (j + 0.5);
              box(
                [0x516469, 0x474442, 0x33464e, 0x647068][style],
                s * 0.45 * w,
                y + 0.39,
                z,
                0.02,
                0.476,
                step * 0.86,
              );
              box(
                facade,
                s * 0.46 * w,
                y + 0.38,
                z - step * 0.45,
                0.047,
                0.695,
                0.065,
              );
            }
          }
          for (const x of [-0.36, -0.12, 0.12, 0.36])
            box(steel, x * w, y + 0.36, front + 0.036, 0.029, 0.7, 0.04);
        }
        box(steel, 0, 0.78, front + 0.08, 0.69 * w, 0.045, 0.198);
        box(trim, 0, 0.78, front + 0.176, 0.69 * w, 0.023, 0.018);
        box(steel, 0, 0.394, front + 0.04, 0.025, 0.61, 0.025);
        box(0x746f68, 0, top + 0.027, mid, span, 0.053, run);
        for (const s of [-1, 1]) {
          box(stone, s * 0.43 * w, top + 0.075, mid, 0.048, 0.15, run);
          box(
            stone,
            0,
            top + 0.075,
            mid + s * (run / 2 - 0.02),
            span,
            0.15,
            0.045,
          );
        }
        box(facade, -0.16 * w, top + 0.195, back + 0.32, 0.394 * w, 0.37, 0.45);
        box(trim, -0.16 * w, top + 0.39, back + 0.32, 0.42 * w, 0.034, 0.49);
        // Leave a service path between the photovoltaic array and the fans.
        if (style !== 1)
          for (let j = 0; j < Math.floor((run - 0.95) / 0.56); j++) {
            const z = back + 0.98 + j * 0.56;
            box(
              stone,
              -0.2 * w,
              top + 0.145,
              z,
              0.319 * w,
              0.043,
              0.487,
              -0.19,
            );
            box(
              0x304c63,
              -0.2 * w,
              top + 0.17,
              z,
              0.29 * w,
              0.018,
              0.46,
              -0.19,
            );
            box(0x728a95, -0.2 * w, top + 0.18, z, 0.012, 0.01, 0.46, -0.19);
          }
        for (let j = 0; j < Math.ceil(run / 2); j++) {
          const z = back + 0.35 + j * 1.35;
          box(0xb4b7b1, 0.21 * w, top + 0.155, z, 0.29 * w, 0.21, 0.38);
          p("tube", steel, 0.21 * w, top + 0.265, z, 0.21, 0.022, 0.21);
          for (let k = -1; k <= 1; k++)
            box(stone, 0.21 * w, top + 0.28, z + 0.052 * k, 0.18, 0.013, 0.014);
        }
        return;
      }
      const metal = [0x965e4d, 0x737979, 0x526675, 0x988c7d][style];
      // Repeated north-light bays with a raised glazed edge facing the street.
      for (let j = 0; j < bays; j++) {
        const z = back + step * (j + 0.5);
        box(
          metal,
          0,
          top + 0.082,
          z,
          span + 0.056,
          0.05,
          step,
          -Math.atan(0.16 / step),
        );
        for (let k = -3; k <= 3; k++)
          box(
            metal,
            k * 0.119 * w,
            top + 0.115,
            z,
            0.019,
            0.023,
            step,
            -Math.atan(0.16 / step),
          );
        box(steel, 0, top + 0.075, z + step * 0.48, span, 0.175, 0.04);
        box(
          0x80a4ac,
          0,
          top + 0.082,
          z + step * 0.48 + 0.024,
          span * 0.9,
          0.113,
          0.02,
        );
        for (const s of [-1, 1]) {
          box(0x4c636a, s * 0.438 * w, 0.806, z, 0.028, 0.28, 0.88 * step);
          for (let k = -2; k <= 2; k++)
            box(
              0x8c918d,
              s * 0.448 * w,
              0.572,
              z + 0.179 * step * k,
              0.031,
              1.01,
              0.023,
            );
        }
      }
      box(steel, 0, 0.46, front + 0.014, 0.591 * w, 0.84, 0.045);
      for (let i = 0; i < 9; i++)
        box(
          0xb3b6b3,
          0,
          0.104 + i * 0.083,
          front + 0.042,
          0.52 * w,
          0.076,
          0.023,
        );
      box(steel, 0, 0.924, front + 0.08, 0.77 * w, 0.048, 0.2);
      const { x, y, z } = workshopStack(o);
      p("tube", 0x747979, x, 1.535, z, 0.149, 1.01, 0.149);
      p("tube", 0x97513d, x, y - 0.11, z, 0.158, 0.15, 0.158);
      p("tube", steel, x, y - 0.022, z, 0.181, 0.044, 0.181);
      box(0xa5a9a7, -0.19 * w, 1.24, z, 0.27 * w, 0.29, 0.31);
      box(0xb8b8b3, 0.04 * w, 1.34, z, 0.49 * w, 0.108, 0.11);
    },
  );
  if (office)
    for (let i = 0; i < levels; i++)
      glass(
        0,
        0.46 + 0.76 * i,
        front + 0.014,
        0.74 * w,
        i ? 0.53 : 0.68,
        0.022,
      ).userData.essential = true;
}

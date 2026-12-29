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
  const style = ((o.style || 0) + (seed % 3)) % 5;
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
      box(0x789458, 0, 0.016, 0, w, 0.032, d);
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

import { roofMotion } from "./feel/atmosphere.js";
import { miniature } from "./miniatures.js";

// Six material families. Avoid the repeating modulo pattern on a 6 m grid.
// Glass, structural frame, spandrel, mullion width, setback.
const offices = [
  [0x4b6267, 0xd1cdbe, 0x344449, 0.08, 0.45],
  [0x39474c, 0x995f49, 0x633f35, 0.24, 0],
  [0x536961, 0x35403e, 0x263832, 0.1, 0.86],
  [0x525861, 0xb69a74, 0x54473e, 0.16, 0.52],
  [0x445764, 0x67727a, 0x293945, 0.07, 0],
  [0x636459, 0xe3dcca, 0x857d6a, 0.27, 0.9],
];
export function officeStyle(x, z) {
  return Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453)) % offices.length;
}

// Bake the facade, crown, terrace and plaza once per style and height.
export function skyline(o, group, window) {
  const office = o.type === "company",
    level = o.level || 1;
  const variant = office ? officeStyle(o.x, o.z) : Math.abs(Math.round(o.x * 7 + o.z * 11)) % 3;
  const floors = office
    ? [5, 3, 6, 4, 7, 3][variant] + level * 2
    : Math.min(14, o.floors + level - 1);
  const [glazing, frame, band, mullion, setback] = offices[variant];
  const stone = office ? frame : [0xe3dfce, 0xe2d2c5, 0xe3e9ea][variant],
    ink = office ? band : 0x263d50;
  const glass = office ? glazing : [0x326882, 0x235c65, 0x415c7d][variant];
  const trim = office ? frame : [0xa5644c, 0x516678, 0xca924c][variant];
  const step = office ? 1.27 : 1.63,
    top = step * floors + 0.28;
  const size = (i) =>
    i < 2 ? 5.6 : 4.6 - (i >= floors - 2 && floors > 5 ? (office ? setback : 0.68) : 0);
  const tower = miniature(
    "city/" + office + "/" + floors + "/" + variant,
    (p) => {
      const box = (...args) => p("block", ...args);
      box(0x8a9292, 0, -0.65, 0, 6, 1.55, 6);
      box(0xe0dbcf, 0, 0.19, 0, 6, 0.16, 6);
      for (let i = 0; i < floors; i++) {
        const w = size(i),
          y = 0.28 + i * step;
        box(i === 0 ? ink : glass, 0, y + step / 2, 0, w, step, w);
        box(office ? trim : stone, 0, y + 0.06, 0, w + 0.16, 0.13, w + 0.16);
        for (const s of [-1, 1]) {
          for (let j = -2; j <= 2; j++) {
            const x = (j * w) / 5,
              z = s * (w / 2 + 0.04);
            const thick = office ? mullion : 0.23;
            box(office ? trim : stone, x, y + step * 0.5, z, thick, step, 0.1);
            box(j === 0 ? trim : stone, z, y + step * 0.5, x, 0.1, step, thick);
          }
          if (!office) {
            const x = ((i + variant) % 2 ? 1 : -1) * w * 0.2;
            box(stone, x, y + 0.08, s * (w / 2 + 0.2), w * 0.49, 0.14, 0.44);
            box(trim, x, y + 0.31, s * (w / 2 + 0.38), w * 0.49, 0.36, 0.07);
          } else {
            box(ink, 0, y + step * 0.83, s * (w / 2 + 0.02), w, 0.17, 0.05);
            box(ink, s * (w / 2 + 0.02), y + step * 0.83, 0, 0.05, 0.17, w);
          }
        }
      }
      if (office) {
        // Recessed glazed lobby, framed doors and projecting entrance canopy.
        box(0x273438, 0, 0.87, 2.88, 1.34, 1.18, 0.08);
        for (const x of [-0.61, 0, 0.61])
          box(frame, x, 0.87, 2.94, 0.045, 1.17, 0.055);
        box(ink, 0, 1.53, 2.78, 2.14, 0.1, 0.44);
        box(0xe4d3ac, 0, 1.47, 2.96, 1.81, 0.028, 0.04);
      }
      const width = size(floors - 1);
      box(stone, 0, top, 0, width + 0.2, 0.16, width + 0.2);
      box(ink, 0, top + 0.085, 0, width - 0.16, 0.04, width - 0.16);
      box(trim, -0.55, top + 0.49, -0.51, 1.9, 0.85, 1.65);
      box(stone, -0.55, top + 0.96, -0.51, 2, 0.1, 1.72);
      for (const x of [-1.2, -0.34, 0.54]) {
        box(0xbbc6c4, x, top + 0.27, 1, 0.69, 0.32, 0.8);
        p("tube", ink, x, top + 0.45, 1, 0.51, 0.07, 0.51);
      }
      if (office && variant % 2 === 0) {
        p("tube", ink, -0.6, top + 1.93, -0.6, 0.08, 2.1, 0.08);
        p("tube", 0xf06552, -0.6, top + 3, -0.6, 0.11, 0.22, 0.11);
      }
      for (const z of [-1, 0, 1])
        box(0x2c6383, 1.27, top + 0.3, z, 0.79, 0.08, 0.92, 0.19);
    },
  );
  group.add(tower);
  roofMotion(group, top, office && variant % 2 === 0);
  for (let i = 0; i < floors; i++)
    for (const side of [-1, 1]) {
      const w = size(i),
        x = ((((i + variant) % 4) - 1.5) * w) / 5;
      window(
        x,
        0.28 + step * (i + 0.54),
        side * (w / 2 + 0.015),
        w * 0.13,
        step * 0.54,
        0.035,
      );
      if ((i + variant) % 2 === 0)
        window(
          side * (w / 2 + 0.015),
          0.28 + step * (i + 0.54),
          -x,
          0.035,
          step * 0.54,
          w * 0.13,
        );
    }
}

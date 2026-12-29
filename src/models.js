import { estate } from "./estates.js";
import { bunkerModel } from "./quakeView.js";
import { animateMaterial } from "./feel/atmosphere.js";
import { skyline } from "./skyline.js";
import { home, cottage, garden } from "./homes.js";
import { passenger, bodyProfile } from "./fleet.js";
import { pavement } from "./roadmesh.js";
import { stage } from "./stages.js";
import { venues } from "./shows.js";
import { dress, facade, vehicleTrim, flowerRing } from "./details.js";
import { resident, miniature } from "./miniatures.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const bevel = new RoundedBoxGeometry(1, 1, 1, 1, 0.055);
import { bridgeHeight } from "./roads.js";
import * as THREE from "three";
import { facility } from "./life.js";
import { ITEMS, height, box2 } from "./config.js";
const box = new THREE.BoxGeometry(1, 1, 1),
  ball = new THREE.IcosahedronGeometry(0.5, 2),
  pole = new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
  cone = new THREE.ConeGeometry(0.5, 1, 12);
const lights = [];
const cache = {};
// Small shared mipmapped materials for facades, vehicle glass and pavement.
function surfaceMap(sample, n = 64) {
  const pixels = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = Math.floor(i / n),
      t = Math.round(sample(x, y, i));
    pixels.set([t, t, t, 255], 4 * i);
  }
  const tex = new THREE.DataTexture(pixels, n, n);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
const glassMap = surfaceMap((x, y) => {
  if (
    x < 3 ||
    x > 60 ||
    y < 3 ||
    y > 60 ||
    Math.abs(x - 31) < 1.6 ||
    Math.abs(y - 47) < 1.3
  )
    return 68;
  return Math.min(
    255,
    126 + y * 1.65 + ((x + y * 0.65) % 46 < 7 ? 49 : 0) + (x < 10 ? 25 : 0),
  );
});
const masonry = surfaceMap((x, y, i) =>
  y % 8 === 0 || (x + 8 * (Math.floor(y / 8) % 2)) % 16 === 0
    ? 197
    : 235 + Math.sin(i * 43) * 9,
);
const aggregate = surfaceMap(
  (x, y, i) =>
    214 + 22 * Math.sin(i * 41 + x * y) + 11 * Math.sin(x * 31 - y * 9),
  128,
);
const mat = (c, glow) =>
  (cache[c + (glow ? "g" : "")] ??= new THREE.MeshStandardMaterial({
    color: c,
    map:
      c === GLASS
        ? glassMap
        : [0xa65943, 0xcc7956, 0xd98f73, 0xd59c80, 0xe7c49f].includes(c)
          ? masonry
          : [0x414c59, 0x4d535b, 0x5b616a, 0x404a54, 0x474e55].includes(c)
            ? aggregate
            : null,
    emissiveMap: c === GLASS && glow ? glassMap : null,
    roughness: glow ? 0.2 : 0.8,
    emissive: glow ? 0xffb347 : 0,
    emissiveIntensity: 0,
  }));
export const glowMats = () => lights;
function add(g, c, x, y, z, w, h, d, geo = box, glow) {
  if (geo === box && Math.min(w, h, d) > 0.3 && Math.max(w, h, d) < 10)
    geo = bevel;
  const material =
    geo === roof
      ? (cache["roof" + c] ??= new THREE.MeshStandardMaterial({
          color: c,
          map: tilePattern,
          roughness: 0.82,
        }))
      : mat(c, glow);
  const m = new THREE.Mesh(geo, material);
  if (glow && c === GLASS) animateMaterial(material, "windows");
  if (glow && !lights.includes(m.material)) lights.push(m.material);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
const sub = (g, x, y, z, r = 0) => {
  const s = new THREE.Group();
  s.position.set(x, y, z);
  s.rotation.y = r;
  g.add(s);
  return s;
};
const DARK = 0x273947,
  WOOD = 0x9b6b43,
  TRIM = 0xfff1dc,
  GLASS = 0x508299;
const leaves = new Map();
let season = 0;
function tint({ material, pine, color }) {
  material.color.copy(color);
  if (season === 2 && !pine)
    material.color.multiply(new THREE.Color().setRGB(3.2, 0.52, 0.28));
  if (season === 3) {
    if (material.vertexColors) material.color.setRGB(1.1, 1.22, 1.45);
    else material.color.lerp(new THREE.Color(0xe2edf4), 0.79);
  }
}
export function treeSeason(index) {
  season = index;
  for (const entry of leaves.values()) tint(entry);
}
export function tree(g, x, z, pine) {
  const first = g.children.length;
  const crown = miniature("crown" + !!pine, (p) => {
    for (const side of [-1, 1])
      p(
        "tube",
        0x765038,
        0.19 * side,
        1.06,
        0,
        0.088,
        0.623,
        0.088,
        0,
        0,
        -side * 0.71,
      );
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = pine ? 0.36 : 0.53;
      if (pine)
        p(
          "taper",
          i % 2 ? 0x376e52 : 0x498353,
          r * Math.cos(a),
          1.14 + (i % 3) * 0.25,
          r * Math.sin(a),
          0.49,
          0.63,
          0.47,
        );
      else
        p(
          "stone",
          [0x48834a, 0x70a750, 0x89b954][i % 3],
          r * Math.cos(a),
          1.51 + (i % 3) * 0.265,
          r * Math.sin(a),
          0.73,
          0.69,
          0.76,
        );
    }
  });
  crown.position.set(x, 0, z);
  g.add(crown);
  add(g, 0x7a5236, x, 0.6, z, 0.22, 1.2, 0.22, pole);
  if (pine)
    [0, 1, 2].forEach((i) =>
      add(
        g,
        [0x3f7048, 0x4b8052, 0x5a905c][i],
        x,
        1.3 + i * 0.5,
        z,
        1.5 - i * 0.35,
        0.9,
        1.5 - i * 0.35,
        cone,
      ),
    );
  else
    [
      [0, 1.5, 0, 1.3, 0x4f8a52],
      [0.4, 1.8, 0.15, 0.9, 0x6aa35a],
      [-0.35, 1.9, -0.2, 0.8, 0x86b866],
      [0.05, 2.2, 0, 0.7, 0x97c470],
    ].forEach(([a, y, b, s, c]) => add(g, c, x + a, y, z + b, s, s, s, ball));
  // Separate the foliage material from the same paint on other buildings.
  for (const m of g.children.slice(first)) {
    if (m.geometry === pole) continue;
    const key = m.material.id + ":" + !!pine;
    if (!leaves.has(key)) {
      const material = m.material.clone();
      animateMaterial(material, "wind");
      const entry = { material, pine, color: m.material.color.clone() };
      leaves.set(key, entry);
      tint(entry);
    }
    m.material = leaves.get(key).material;
  }
}
function bench(g, x, z, r) {
  const s = sub(g, x, 0, z, r);
  [-0.12, 0.12].forEach((v) => add(s, WOOD, 0, 0.45, v, 1.4, 0.07, 0.2));
  [0.65, 0.85].forEach((y) => add(s, WOOD, 0, y, -0.27, 1.4, 0.14, 0.07));
  [-0.6, 0.6].forEach((v) => add(s, DARK, v, 0.3, -0.05, 0.08, 0.6, 0.45));
}
// Local +Z is forward. The rear lift, crew and light bar animate independently.
const contact = new THREE.MeshBasicMaterial({
  color: 0x102335,
  transparent: true,
  opacity: 0.36,
  depthWrite: false,
});
function freightTruck() {
  const g = new THREE.Group(),
    crew = sub(g, 0, 0, 0),
    lift = sub(g, 0, 0, 0),
    pallets = [];
  add(g, 0x273b49, 0, 0.32, 0, 1, 0.25, 3.14);
  add(g, 0x087a98, 0, 0.85, 1.02, 1.06, 1.03, 1.03);
  add(g, 0xffb744, 0, 1.43, 1.03, 1.1, 0.13, 1.07);
  add(g, 0x275265, 0, 1.05, 1.55, 0.93, 0.51, 0.06);
  add(g, 0x182632, 0, 0.57, 1.56, 0.52, 0.21, 0.06);
  add(g, 0x906444, 0, 0.5, -0.54, 1.1, 0.13, 2.08);
  for (const side of [-1, 1]) {
    add(g, 0x304f60, side * 0.54, 1.05, 1.1, 0.045, 0.47, 0.68);
    add(g, 0xffe8a5, side * 0.39, 0.59, 1.55, 0.2, 0.17, 0.07, box, true);
    add(g, 0xd64533, side * 0.4, 0.38, -1.59, 0.2, 0.12, 0.05);
    add(g, 0xffc14d, side * 0.55, 0.52, -0.54, 0.05, 0.09, 2);
    for (const z of [-1.19, -0.62, 1.07]) {
      add(
        g,
        0x1c2732,
        side * 0.46,
        0.24,
        z,
        0.48,
        0.17,
        0.48,
        pole,
      ).rotation.z = Math.PI / 2;
      add(
        g,
        0xa4b4b7,
        side * 0.555,
        0.24,
        z,
        0.24,
        0.04,
        0.24,
        pole,
      ).rotation.z = Math.PI / 2;
    }
  }
  for (let i = 0; i < 3; i++) {
    const pallet = sub(g, 0, 0, 0);
    pallets.push(pallet);
    add(pallet, i === 1 ? 0xd99442 : 0xe6b46b, 0, 0.36, 0, 0.96, 0.72, 0.61);
    add(pallet, 0xfbecce, 0, 0.36, 0, 0.12, 0.73, 0.62);
    for (const side of [-1, 1])
      add(pallet, 0x387069, side * 0.482, 0.37, 0, 0.02, 0.72, 0.08);
  }
  add(crew, 0xff8535, 0, 0.54, 0, 0.36, 0.6, 0.25);
  add(crew, 0xffe997, 0, 0.59, 0, 0.38, 0.1, 0.27);
  add(crew, 0xb77d57, 0, 0.97, 0, 0.28, 0.31, 0.27, ball);
  add(crew, 0xfec738, 0, 1.13, 0, 0.34, 0.13, 0.34, pole);
  for (const i of [-1, 1])
    add(crew, 0x25455d, i * 0.1, 0.18, 0, 0.14, 0.32, 0.18);
  for (const i of [-1, 1]) {
    add(crew, 0xff9c41, i * 0.23, 0.71, 0.14, 0.11, 0.13, 0.41);
    add(crew, 0x303849, i * 0.23, 0.71, 0.38, 0.12, 0.14, 0.12);
  }
  g.userData = { crew, lift, pallets, lamps: [] };
  return g;
}
export function cargoMotion(g, t, mill) {
  const loading = t.order === "outgoing";
  const phase = t.wait / 2.6;
  const dir = mill ? Math.atan2(mill.x - t.x, mill.z - t.z) - t.angle : 0;
  const reach = mill
    ? Math.min(3.4, Math.hypot(mill.x - t.x, mill.z - t.z))
    : 0;
  const worker = g.userData.crew;
  for (const [i, pallet] of g.userData.pallets.entries()) {
    const u = Math.min(1, Math.max(0, phase * 3 - (loading ? i : 2 - i)));
    const f = loading ? (t.loading ? 1 - u : 0) : u;
    const rise = Math.sin(Math.PI * f);
    pallet.visible = f < 1;
    pallet.position.set(
      Math.sin(dir) * reach * f,
      0.57 + rise * 0.13,
      (0.13 - i * 0.67) * (1 - f) + Math.cos(dir) * reach * f,
    );
    pallet.rotation.y = f * dir;
    if (u > 0 && u < 1) {
      worker.position.set(
        pallet.position.x + Math.sin(dir) * 0.84,
        0,
        pallet.position.z + Math.cos(dir) * 0.84,
      );
      worker.rotation.y = dir + Math.PI;
      worker.rotation.x = 0.13 * rise;
    }
  }
}
export function serviceVehicle(kind, recycling = false) {
  if (kind === "patrol") kind = "security";
  if (kind === "icecream") {
    const g = new THREE.Group(),
      crew = sub(g, 0, 0, 0),
      lift = sub(g, 0, 0, 0);
    g.add(iceVendor(true));
    crew.add(iceCone(1));
    crew.scale.setScalar(2);
    g.userData = { crew, lift, lamps: [] };
    return g;
  }
  if (kind === "freight") return freightTruck();
  if (kind === "hearse") {
    const g = new THREE.Group(),
      crew = new THREE.Group(),
      lift = new THREE.Group();
    const dark = 0x1b2230,
      chrome = 0xc6cacf;
    add(g, dark, 0, 0.43, 0, 0.96, 0.5, 2.72);
    add(g, dark, 0, 0.84, -0.27, 0.93, 0.56, 2.03);
    add(g, chrome, 0, 1.15, -0.27, 0.97, 0.06, 2.06);
    add(g, 0x597581, 0, 0.9, 0.76, 0.85, 0.42, 0.05);
    add(g, chrome, 0, 0.36, 1.37, 0.99, 0.13, 0.06);
    add(g, 0x344758, 0, 0.86, -1.3, 0.8, 0.4, 0.05);
    for (const side of [-1, 1]) {
      for (const z of [-0.92, 0.92])
        add(
          g,
          0x171b20,
          side * 0.46,
          0.25,
          z,
          0.43,
          0.16,
          0.43,
          pole,
        ).rotation.z = Math.PI / 2;
      add(g, 0x405a69, side * 0.48, 0.87, -0.26, 0.04, 0.4, 1.82);
      add(g, chrome, side * 0.5, 0.68, -0.26, 0.035, 0.055, 2.14);
      add(g, 0xd7bb79, side * 0.51, 0.89, -0.62, 0.04, 0.08, 0.83);
      add(g, 0xffedbe, side * 0.32, 0.52, 1.38, 0.24, 0.12, 0.05, box, true);
      add(g, 0xb73333, side * 0.4, 0.49, -1.36, 0.12, 0.2, 0.04);
    }
    for (const z of [-0.55, 0.55]) {
      add(crew, dark, 0, 0.49, z, 0.34, 0.68, 0.28);
      add(crew, 0xad7751, 0, 0.99, z, 0.28, 0.3, 0.29, ball);
    }
    add(crew, 0x69402e, 0.32, 0.58, 0, 0.45, 0.3, 1.38);
    add(crew, 0xe8cd91, 0.32, 0.75, 0, 0.49, 0.06, 1.4);
    g.add(crew, lift);
    crew.visible = false;
    g.userData = { lamps: [], crew, lift };
    return g;
  }
  const g = new THREE.Group(),
    waste = kind === "waste",
    police = kind === "security",
    fire = kind === "firehouse";
  const paint = waste
    ? recycling
      ? 0x1466a0
      : 0x24986e
    : fire
      ? 0xea432b
      : police
        ? 0x143969
        : 0xfcfaf2;
  const accent = waste
    ? recycling
      ? 0x74e1de
      : 0x9ccc54
    : fire
      ? 0xffdc58
      : police
        ? 0xf6f6ee
        : 0xe6383d;
  const len = police ? 2.28 : 3.16;
  g.add(vehicleTrim(kind));
  const cab = police ? 0.14 : 0.84;
  const shadow = new THREE.Mesh(pole, contact);
  shadow.position.y = 0.045;
  shadow.scale.set(1.72, 0.012, len * 1.24);
  g.add(shadow);
  add(g, 0x263844, 0, 0.32, 0, 1.19, 0.32, len);
  add(g, paint, 0, 0.62, 0, 1.24, 0.48, len);
  add(g, 0x23445a, 0, 0.99, cab, 1.14, 0.45, police ? 1.36 : 1.16);
  add(g, police ? TRIM : paint, 0, 1.26, cab, 1.25, 0.13, police ? 1.35 : 1.27);
  add(g, 0xa6c4cc, 0, 0.35, len / 2, 1.34, 0.16, 0.12);
  add(g, DARK, 0, 0.64, len / 2, 0.51, 0.22, 0.045);
  for (const side of [-1, 1]) {
    for (const z of [-len * 0.32, len * 0.32]) {
      add(
        g,
        0x18232d,
        0.59 * side,
        0.32,
        z,
        0.57,
        0.24,
        0.57,
        pole,
      ).rotation.z = Math.PI / 2;
      add(
        g,
        0xa9b5bc,
        0.719 * side,
        0.32,
        z,
        0.24,
        0.03,
        0.24,
        pole,
      ).rotation.z = Math.PI / 2;
    }
    add(g, 0xffebb4, 0.43 * side, 0.7, len / 2, 0.26, 0.15, 0.05, box, true);
    add(g, 0xff3425, 0.44 * side, 0.59, -len / 2, 0.19, 0.16, 0.06, box, true);
    add(g, accent, 0.632 * side, 0.71, 0, 0.04, 0.16, len - 0.07);
  }
  if (!police) {
    add(g, paint, 0, 1.13, -0.65, 1.26, 0.85, 1.87);
    if (fire) {
      for (const side of [-1, 1]) {
        add(g, 0xb9c9d0, 0.64 * side, 1.06, -0.65, 0.05, 0.58, 1.68);
        add(g, TRIM, 0.3 * side, 1.64, -0.62, 0.07, 0.08, 1.94);
      }
      for (let i = 0; i < 7; i++)
        add(g, TRIM, 0, 1.64, -1.45 + i * 0.27, 0.6, 0.07, 0.065);
    } else if (waste) {
      add(g, accent, 0, 1.58, -0.6, 1.3, 0.15, 1.89);
      add(g, DARK, 0, 1.04, -1.58, 0.92, 0.54, 0.08);
    } else {
      add(g, accent, 0, 1.58, -0.64, 0.24, 0.06, 1.04);
      add(g, accent, 0, 1.58, -0.64, 0.98, 0.06, 0.24);
      for (const side of [-1, 1]) {
        add(g, accent, 0.65 * side, 1.18, -0.7, 0.06, 0.49, 0.14);
        add(g, accent, 0.65 * side, 1.18, -0.7, 0.06, 0.14, 0.5);
      }
    }
  }
  // One cached assembly for equipment that distinguishes each responder from above.
  g.add(
    miniature("equipment:" + kind + ":" + recycling, (p) => {
      const panel = (...args) => p("block", ...args);
      if (waste) {
        for (const side of [-1, 1]) {
          p(
            "tube",
            DARK,
            side * 0.6,
            0.32,
            -0.48,
            0.57,
            0.24,
            0.57,
            0,
            0,
            Math.PI / 2,
          );
          p(
            "tube",
            0xb3c0c4,
            side * 0.728,
            0.32,
            -0.48,
            0.29,
            0.028,
            0.29,
            0,
            0,
            Math.PI / 2,
          );
          panel(0x374654, side * 0.52, 1.17, -1.57, 0.13, 1.09, 0.18, 0.16);
          panel(0xffbc39, side * 0.49, 1.73, -1.51, 0.2, 0.13, 0.18);
          for (let j = 0; j < 4; j++)
            panel(
              0xffdb69,
              side * 0.67,
              0.98,
              -1.28 + j * 0.26,
              0.055,
              0.22,
              0.11,
              0.52,
            );
        }
        if (recycling) {
          for (let j = 0; j < 3; j++) {
            panel(0x183443, 0, 1.69, -1.16 + j * 0.56, 1.06, 0.095, 0.45);
            panel(
              [0x65c170, 0xffbc40, 0x66adef][j],
              0,
              1.75,
              -1.16 + j * 0.56,
              0.95,
              0.06,
              0.35,
            );
          }
        } else {
          panel(0x2b6958, 0, 1.68, -0.62, 1.09, 0.06, 1.58);
          for (let j = 0; j < 6; j++)
            panel(0xb4dd71, 0, 1.73, -1.24 + j * 0.25, 1.13, 0.068, 0.065);
        }
      } else if (fire) {
        for (const side of [-1, 1]) {
          p(
            "ring",
            0xfab549,
            side * 0.69,
            1.15,
            -1.09,
            0.53,
            0.53,
            0.64,
            0,
            Math.PI / 2,
          );
          panel(0xd02518, side * 0.48, 1.6, -0.6, 0.14, 0.13, 1.74);
        }
      } else if (police) {
        panel(0x264057, 0, 0.93, -0.92, 1, 0.08, 0.31);
        for (const side of [-1, 1])
          for (let i = 0; i < 6; i++)
            panel(
              0x2165af,
              0.66 * side,
              0.68 + (i % 2) * 0.063,
              i * 0.15 - 0.47,
              0.04,
              0.09,
              0.14,
            );
      } else {
        for (const side of [-1, 1]) {
          panel(0x29465a, side * 0.3, 1.24, -1.61, 0.46, 0.36, 0.06);
          panel(0xff4a3e, side * 0.48, 1.51, -1.62, 0.21, 0.1, 0.06);
        }
      }
    }),
  );
  const lamps = [-1, 1].map((side) => {
    const light = add(g, TRIM, 0.3 * side, 1.4, cab, 0.47, 0.15, 0.22);
    light.material = new THREE.MeshBasicMaterial({
      color: waste ? 0xffb422 : side === 1 ? 0x46acff : 0xff342b,
    });
    return light;
  });
  const lift = sub(g, 0, 0.57, -len / 2);
  if (waste) {
    add(lift, DARK, 0, -0.1, -0.22, 0.86, 0.1, 0.5);
    add(lift, 0x628047, 0, 0.25, -0.25, 0.65, 0.64, 0.49);
    add(lift, 0xffd252, 0, 0.59, -0.25, 0.69, 0.1, 0.52);
  }
  const crew = sub(g, 0, 0, 0);
  add(crew, fire || waste ? 0xffba3b : paint, 0, 0.49, 0, 0.38, 0.61, 0.33);
  add(crew, 0xbd8763, 0, 0.97, 0, 0.34, 0.35, 0.35, ball);
  add(crew, paint, 0, 1.11, 0, 0.41, 0.2, 0.41, ball);
  for (const side of [-1, 1])
    add(crew, DARK, side * 0.11, 0.13, 0, 0.15, 0.26, 0.18);
  g.userData = { lamps, lift, crew };
  g.scale.setScalar(0.72);
  return g;
}
export function car(g, x, z, c, r, id = 5) {
  const s = sub(g, x, 0, z, r);
  s.add(passenger(id, c));
  const tail = [];
  const { length, belt } = bodyProfile(id);
  for (const side of [-1, 1]) {
    tail.push(
      add(
        s,
        0xd33428,
        side * 0.34,
        belt - 0.13,
        -length / 2 - 0.023,
        0.19,
        0.127,
        0.02,
      ),
    );
    add(
      s,
      0xffedb4,
      side * 0.325,
      belt - 0.12,
      length / 2 + 0.027,
      0.217,
      0.1,
      0.014,
      box,
      true,
    );
  }
  return tail;
}
// Four pitched faces with planar UVs keep rows of tiles parallel to the eaves.
const roof = new THREE.BufferGeometry();
{
  const vertices = [],
    uv = [];
  for (let i = 0; i < 4; i++) {
    const edge = new THREE.Vector3(0.5, 0, 0.5);
    for (const [x, y] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0, 0.5],
    ]) {
      edge
        .set(x, y, y > 0 ? 0 : 0.5)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), (i * Math.PI) / 2);
      vertices.push(...edge.toArray());
      uv.push(x + 0.5, y + 0.5);
    }
  }
  roof.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  roof.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  roof.computeVertexNormals();
}
function shingles() {
  const n = 128,
    pixels = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const row = Math.floor(y / 16),
        col = Math.floor((x + (row % 2) * 5) / 10);
      const t =
        (y % 16 < 2 ? 135 : 234 - 2 * (y % 16)) +
        Math.sin(row * 17 + col * 7) * 15 -
        ((x + (row % 2) * 5) % 10 === 0 ? 40 : 0);
      pixels.set([t, t, t, 255], (y * n + x) * 4);
    }
  const tex = new THREE.DataTexture(pixels, n, n);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
const tilePattern = shingles();
function apartment(g, o) {
  const top = 1.8 * o.floors;
  add(
    g,
    o.rich ? 0x668795 : [0xe7c49f, 0xd59c80, 0x9dbabe][o.style % 3],
    0,
    top / 2,
    0,
    4.3,
    top,
    3.9,
  );
  for (let i = 0; i < o.floors; i++) {
    const y = i * 1.8;
    add(g, TRIM, 0, y + 0.08, 0, 4.65, 0.16, 4.5);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 0.81;
        if (!i && j === 1 && side === 1) {
          add(g, 0x325b59, x, 0.83, 2, 0.72, 1.53, 0.12);
          add(g, 0xf4aa4c, x, 1.62, 2.18, 1, 0.08, 0.54);
        } else {
          add(g, 0x285456, x, y + 0.93, side * 1.99, 0.64, 0.97, 0.1);
          add(g, GLASS, x, y + 0.96, side * 2.05, 0.51, 0.74, 0.04, box, true);
          if (o.units[i * 5 + j].quality > 1)
            add(g, 0xb65439, x, y + 1.51, side * 2.12, 0.74, 0.09, 0.28);
        }
      }
      for (const z of [-1, 0, 1])
        add(g, GLASS, side * 2.16, y + 1, z, 0.05, 0.93, 0.66, box, true);
    }
    if (i) {
      add(g, 0x2f645d, 0, y + 0.58, 2.22, 4.3, 0.08, 0.06);
      for (let j = -5; j <= 5; j++)
        add(g, DARK, j * 0.41, y + 0.34, 2.22, 0.04, 0.52, 0.04);
    }
  }
  for (const x of [-2.22, 2.22])
    add(g, 0x2a5e6b, x, top / 2, 0, 0.24, top, 0.68);
  for (const x of [-0.8, 0.7])
    add(g, 0x244963, x, top + 0.32, 1, 1.38, 0.1, 1.3).rotation.x = 0.14;
  for (const side of [-1, 1]) {
    add(g, TRIM, side * 2.24, top + 0.21, 0, 0.13, 0.29, 4.5);
    add(g, TRIM, 0, top + 0.21, side * 2.17, 4.63, 0.29, 0.13);
    for (const x of [-1.85, 1.85])
      add(g, 0x39615e, x, top / 2, side * 1.98, 0.115, top, 0.15);
  }
  add(g, 0x39716b, 0, top, 0, 4.63, 0.24, 4.4);
  add(g, TRIM, -1, top + 0.46, -0.9, 1.2, 0.75, 1.3);
  add(g, 0x496879, 1.1, top + 0.5, -0.9, 0.9, 0.8, 0.9, pole);
}
function flat(g, o) {
  if (o.roomsPerFloor === 5) return apartment(g, o);
  const wall = [0xd98f73, 0xe9c9a1, 0xa9bfa8][o.style % 3],
    q = o.units[0].quality,
    H = 1.7,
    n = o.floors;
  add(g, 0xb8aea0, 0, 0.12, 0, 4.8, 0.24, 4.6);
  for (let f = 0; f < n; f++) {
    const y = 0.24 + f * H,
      q = o.units[f].quality;
    if (o.style === 1) {
      add(g, 0x387574, 1.15, y + 0.85, 1.98, 1.35, 1.7, 0.42);
      add(g, GLASS, 1.15, y + 0.92, 2.2, 1.1, 0.9, 0.04, box, true);
      add(g, TRIM, 1.15, y + 1.55, 2.18, 1.55, 0.1, 0.54);
      add(g, 0x387574, -1.6, y + 0.85, 2, 0.15, 1.7, 0.15);
    }

    add(g, wall, 0, y + H / 2, 0, 3.6, H, 3.6);
    add(g, TRIM, 0, y + H, 0, 3.8, 0.14, 3.8);
    for (let side = 0; side < 4; side++) {
      const s = sub(g, 0, y, 0, (side * Math.PI) / 2),
        front = side === 0;
      for (const x of front && !f ? [0.9] : [-0.9, 0.9]) {
        add(s, TRIM, x, 0.92, 1.82, 1, 1, 0.08);
        add(s, GLASS, x, 0.92, 1.87, 0.84, 0.84, 0.03, box, true);
        add(s, TRIM, x, 0.92, 1.9, 0.05, 0.84, 0.03);
        add(s, TRIM, x, 0.4, 1.93, 1.15, 0.09, 0.22);
        if (q > 1)
          add(s, 0xc4553d, x, 1.48, 2, 1.1, 0.07, 0.4).rotation.x = 0.3;
      }
      if (front && f) {
        add(s, WOOD, -0.85, 0.35, 2.2, 0.48, 0.1, 0.45);
        add(s, DARK, -0.85, 0.22, 2.2, 0.1, 0.28, 0.1);
        add(s, DARK, 0, 1.42, 2.32, 2.6, 0.025, 0.025);
        [0xffbd55, 0xf6ece2, 0x4687a0].forEach((c, i) =>
          add(s, c, i * 0.45 - 0.6, 1.2, 2.32, 0.36, 0.44, 0.04),
        );
        add(s, 0x9d968c, 0, 0.08, 2.15, 2.9, 0.12, 0.7);
        add(s, DARK, 0, 0.72, 2.47, 2.9, 0.06, 0.06);
        for (let x = -1.4; x <= 1.4; x += 0.2)
          add(s, DARK, x, 0.44, 2.47, 0.035, 0.55, 0.035);
        add(s, 0x704b39, 0, 0.7, 1.83, 0.6, 1.25, 0.08);
        add(s, 0x5f9a57, 1.2, 0.35, 2.2, 0.35, 0.4, 0.35, ball);
      }
    }
  }
  add(g, 0x704b39, -0.8, 0.94, 1.84, 0.7, 1.4, 0.1);
  add(g, 0xf2b84b, -0.55, 0.95, 1.91, 0.07, 0.07, 0.07, ball);
  add(g, 0xfff0b0, -0.8, 1.75, 1.9, 0.16, 0.1, 0.1, box, true);
  add(g, 0xd5cdbf, -0.8, 0.08, 2.45, 1, 0.16, 0.4);
  for (let f = 1; f < n; f++)
    for (let i = 0; i < 9; i++)
      add(
        g,
        0x9d968c,
        -2.12,
        0.24 + (f - 1) * H + ((i + 1) * H) / 9,
        (f % 2 ? 1 : -1) * (1.6 - i * 0.4),
        0.55,
        0.12,
        0.42,
      );
  const top = 0.3 + n * H;
  if (n === 1 && o.style !== 1) {
    add(g, 0x553b3a, 0, top - 0.01, 0, 4.31, 0.13, 4.31);
    add(
      g,
      o.lotW === 3 ? 0x275c72 : o.lotW === 7 ? 0x953d32 : 0xa8503a,
      0,
      top + 0.62,
      0,
      4.3,
      1.3,
      4.3,
      roof,
    );
    add(g, 0x866351, 1, top + 0.87, -0.8, 0.43, 1.04, 0.43);
    add(g, DARK, 1, top + 1.41, -0.8, 0.56, 0.12, 0.56);
    for (const x of [-1.65, 0.96]) {
      add(g, WOOD, x, 0.52, 2.16, 1.1, 0.4, 0.48);
      for (const dx of [-0.36, 0, 0.36])
        add(g, 0x528552, x + dx, 0.77, 2.16, 0.43, 0.39, 0.52, ball);
    }
  } else {
    for (let side = 0; side < 4; side++)
      add(
        sub(g, 0, top, 0, (side * Math.PI) / 2),
        TRIM,
        0,
        0.22,
        1.75,
        3.7,
        0.36,
        0.18,
      );
    add(g, 0x497a77, 0, top + 0.01, 0, 3.52, 0.14, 3.52);
    for (const x of [-0.95, 0, 0.95]) {
      add(g, 0x86b8cd, x, top + 0.28, 0.72, 0.91, 0.14, 1.22).rotation.x = 0.18;
      add(g, 0x214463, x, top + 0.35, 0.73, 0.84, 0.045, 1.14).rotation.x =
        0.18;
    }
    add(g, 0x8c9498, -0.8, top + 0.5, -0.8, 1, 0.9, 1);
    add(g, DARK, -0.8, top + 0.97, -0.8, 0.65, 0.075, 0.65, pole);
    add(g, 0x4f7f9c, 0.9, top + 0.55, -0.7, 0.8, 0.8, 0.8, pole);
  }
  if (q > 2)
    for (const x of [-0.7, 0.7])
      add(
        g,
        0x24476b,
        x,
        n === 1 ? top + 0.75 : top + 0.3,
        1,
        1,
        0.06,
        1,
      ).rotation.x = 0.55;
}
function ribbon(g, o, width, color, off, lift) {
  const geo = new THREE.PlaneGeometry(
    o.len,
    width,
    Math.ceil(o.len),
    Math.ceil(width),
  );
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, off);
  const p = geo.attributes.position,
    c = Math.cos(o.a),
    s = Math.sin(o.a);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, height(o.x + x * c + z * s, o.z - x * s + z * c) + lift);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat(color));
  m.receiveShadow = true;
  m.userData.own = true;
  g.add(m);
}
export function model(o, exits = [], profile) {
  if (["factory", "company"].includes(o.type) && o.lotW >= 2 && !(o.lotW >= 5 && o.lotD >= 5)) {
    const g = model({ ...o, lotW: undefined, lotD: undefined });
    g.children[0].scale.set(
      o.lotW / ITEMS[o.type].w,
      1,
      o.lotD / ITEMS[o.type].d,
    );
    return g;
  }
  const g = new THREE.Group(),
    t = o.type,
    { w, d } = box2(o);
  g.position.set(o.x, 0, o.z);
  g.rotation.y = o.a;
  if (t === "gate") {
    const gate = sub(g, 0, height(o.x, o.z), 0);
    for (const side of [-1, 1]) {
      add(gate, 0xb25e43, side * 1.52, 1.38, 0, 0.32, 3.25, 0.48);
      add(gate, TRIM, side * 1.52, 2.65, 0, 0.42, 0.22, 0.61);
      add(gate, 0xffcd67, side * 1.52, 2.16, 0.3, 0.24, 0.38, 0.19, box, true);
      add(gate, DARK, side * 1.52, 0.38, 0, 0.42, 0.66, 0.52);
    }
    gate.add(
      miniature("gateTrim", (p) => {
        for (const s of [-1, 1]) {
          p("tube", 0x253745, 1.53 * s, 3.88, 0, 0.055, 0.95, 0.055);
          p("block", 0xffbf45, s * 1.302, 4.151, 0, 0.45, 0.31, 0.06);
          for (let i = 0; i < 4; i++)
            p(
              "block",
              0xf6cd79,
              1.52 * s,
              0.31 + i * 0.42,
              0.13,
              0.422,
              0.084,
              0.22,
            );
        }
      }),
    );
    add(gate, 0x285853, 0, 3, 0, 3.82, 0.65, 0.54);
    add(gate, 0xd56d44, 0, 3.42, 0, 4.15, 0.19, 0.85);
    for (let i = -1; i <= 1; i++)
      add(
        gate,
        0xffcb6c,
        i * 0.46,
        3,
        0.29,
        0.22,
        0.22,
        0.04,
        box,
        true,
      ).rotation.z = 0.785;
    return g;
  }
  if (t === "road") {
    if (o.toll) {
      const at = o.toll.offset;
      const y = height(o.x + at * Math.cos(o.a), o.z - at * Math.sin(o.a));
      const gate = miniature(
        "toll" + !!o.wide + ":" + !!o.toll.rate,
        (part) => {
          const span = o.wide ? 5.1 : 2.98;
          const beam = (...args) => part("block", ...args);
          for (const side of [-1, 1]) {
            const z = (side * span) / 2;
            beam(0x28445b, 0, 1.44, z, 0.2, 2.82, 0.19);
            for (let i = 0; i < 3; i++)
              beam(0xffbf3b, 0, 0.36 + i * 0.37, z, 0.23, 0.18, 0.22);
            beam(0x18415c, side * 0.39, 2.86, 0, 0.1, 0.66, span - 0.24);
            for (let i = -1; i <= 1; i += 2) {
              beam(
                o.toll.rate ? 0x5efbc2 : 0xffcd60,
                side * 0.455,
                2.84,
                span * i * 0.26,
                0.04,
                0.13,
                0.38,
              );
              beam(
                0x253349,
                side * 0.26,
                2.41,
                span * i * 0.26,
                0.19,
                0.25,
                0.29,
              );
            }
          }
          beam(0xffbc39, 0, 3.23, 0, 1, 0.13, span + 0.32);
          beam(0x146c70, 0, 3.32, 0, 0.82, 0.08, span + 0.05);
          beam(0xffe8aa, 0, 0.186, 0, 0.12, 0.02, span);
        },
      );
      gate.position.set(at, y, 0);
      g.add(gate);
    }
    if (o.highway) {
      const ground = (x, z) =>
        height(
          o.x + x * Math.cos(o.a) + z * Math.sin(o.a),
          o.z - x * Math.sin(o.a) + z * Math.cos(o.a),
        );
      ribbon(g, o, 5.6, 0x37414c, 0, 0.23);
      // Split the divider, reflectors and shoulders at live street entrances.
      const clear = (x, pad = 3) => exits.every((at) => Math.abs(x - at) > pad);
      for (let x = -o.len / 2 + 0.75; x < o.len / 2; x += 1.5) {
        const y = ground(x, 0);
        const slope = Math.atan2(
          ground(x + 0.75, 0) - ground(x - 0.75, 0),
          1.5,
        );
        add(g, 0xa7acaa, x, y + 0.39, 0, 1.51, 0.33, 0.21).rotation.z = slope;
        if (Math.floor(x) % 3 === 0)
          add(g, 0xffbc52, x, y + 0.58, 0, 0.17, 0.065, 0.23, box, true);
      }
      for (const side of [-1, 1]) {
        ribbon(g, o, 0.06, 0xf2b64c, side * 0.19, 0.27);
        ribbon(g, o, 0.24, 0x737b82, side * 2.68, 0.24);
        for (const lane of [0.73, 1.94])
          ribbon(g, o, 0.68, 0x404a54, side * lane, 0.245);
        for (let x = -o.len / 2; x < o.len / 2; x += 3) {
          const z = side * 1.33;
          add(g, 0xf8f2e2, x, ground(x, z) + 0.3, z, 1.45, 0.02, 0.085);
          if (!clear(x, 12)) continue;
          const edge = side * 2.51;
          add(
            g,
            0xf6f4df,
            x,
            ground(x, edge) + 0.28,
            edge,
            3.02,
            0.018,
            0.085,
          ).rotation.z = Math.atan2(
            ground(x + 1.5, edge) - ground(x - 1.5, edge),
            3,
          );
          if (side === -1) {
            add(
              g,
              0xb9c5c7,
              x,
              ground(x, edge) + 0.59,
              -2.74,
              3.02,
              0.16,
              0.09,
            ).rotation.z = Math.atan2(
              ground(x + 1.5, edge) - ground(x - 1.5, edge),
              3,
            );
            add(g, DARK, x, ground(x, edge) + 0.4, -2.74, 0.1, 0.44, 0.1);
          }
          if (x % 18 === 0 && clear(x, 4)) {
            const y = ground(x, side * 2.65);
            add(g, DARK, x, y + 1.55, side * 2.65, 0.09, 3, 0.09);
            add(g, TRIM, x, y + 3, side * 2.35, 0.16, 0.12, 0.8);
            add(
              g,
              0xffdf98,
              x,
              y + 2.94,
              side * 2.15,
              0.2,
              0.1,
              0.45,
              box,
              true,
            );
          }
        }
      }
      return g;
    }
    g.add(pavement(o, profile));
    return g;
  }
  if (t === "circle") {
    const ring = new THREE.RingGeometry(2.48, 4.92, 48);
    ring.rotateX(-Math.PI / 2);
    const pos = ring.attributes.position;
    const ground = (x, z) =>
      height(
        o.x + x * Math.cos(o.a) + z * Math.sin(o.a),
        o.z - x * Math.sin(o.a) + z * Math.cos(o.a),
      );
    for (let i = 0; i < pos.count; i++)
      pos.setY(i, ground(pos.getX(i), pos.getZ(i)) + 0.19);
    const road = new THREE.Mesh(ring, mat(0x455462));
    road.userData.own = true;
    g.add(road);
    for (let i = 0; i < 24; i++) {
      const angle = (i * Math.PI) / 12,
        x = 3.7 * Math.cos(angle),
        z = 3.7 * Math.sin(angle);
      add(g, TRIM, x, ground(x, z) + 0.23, z, 0.09, 0.03, 0.46).rotation.y =
        -angle;
    }
    const island = sub(g, 0, height(o.x, o.z) + 0.22, 0);
    add(island, 0x80b06a, 0, -0.32, 0, 4.9, 0.84, 4.9, pole);
    tree(island, 0, 0);
    island.add(flowerRing());
    for (const side of [-1, 1])
      add(island, 0xfdb943, side * 1.4, 0.28, 0, 0.86, 0.6, 0.86, ball);
    return g;
  }
  if (t === "bridge") {
    const y = (x) =>
      height(o.x + x * Math.cos(o.a), o.z - x * Math.sin(o.a)) +
      bridgeHeight(x);
    for (let i = -12; i < 12; i++) {
      const x = i + 0.5,
        h = (y(i) + y(i + 1)) / 2,
        slope = Math.atan(y(i + 1) - y(i));
      const deck = sub(g, x, h, 0);
      deck.rotation.z = slope;
      add(deck, 0x475461, 0, -0.05, 0, 1.13, 0.34, 3.35);
      for (const side of [-1, 1]) {
        add(deck, 0xd3dfdc, 0, 0.31, side * 1.58, 1.15, 0.41, 0.13);
        add(deck, 0x325368, 0, 0.68, side * 1.58, 1.14, 0.065, 0.11);
        add(deck, 0x618297, 0, 0.59, side * 1.58, 0.08, 0.21, 0.08);
        if (i % 3 === 0)
          add(deck, 0xffb334, 0, 0.42, side * 1.5, 0.2, 0.1, 0.04);
      }
      if (i % 2 === 0) add(deck, 0xffcf68, 0, 0.14, 0, 0.77, 0.02, 0.1);
      if (i === -5 || i === 4)
        add(g, 0x879798, x, h - 2.05, 0, 0.74, 3.75, 2.76);
    }
    return g;
  }
  if (t === "path") {
    g.add(pavement(o, profile));
    return g;
  }
  const b = sub(g, 0, 0, 0),
    c = Math.cos(o.a),
    s = Math.sin(o.a);
  b.position.y = Math.max(
    ...[
      [0, 0],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ].map(([i, j]) =>
      height(
        o.x + ((i * w) / 2) * c + ((j * d) / 2) * s,
        o.z - ((i * w) / 2) * s + ((j * d) / 2) * c,
      ),
    ),
  );
  if (t === "bin") {
    add(b, 0x253841, 0, 0.1, 0, 0.64, 0.2, 0.62);
    add(b, 0x13856c, 0, 0.52, 0, 0.57, 0.8, 0.54);
    add(b, 0xffca48, 0, 0.8, 0, 0.6, 0.085, 0.56);
    add(b, 0x203638, 0, 0.95, 0, 0.66, 0.11, 0.62);
    for (const sign of [-1, 1]) {
      add(b, 0x34ae84, sign * 0.29, 1.09, 0, 0.07, 0.26, 0.57);
      add(b, 0xebfff6, 0, 0.56, sign * 0.276, 0.24, 0.22, 0.025);
      add(b, 0x13856c, 0, 0.56, sign * 0.293, 0.13, 0.12, 0.02);
    }
    add(b, 0x15745d, 0, 1.24, 0, 0.68, 0.08, 0.64);
    return g;
  }
  if (t === "farm") {
    add(b, 0x926344, 0, -0.45, 0, w, 1, d);
    const field = sub(b, 0, 0.08, 0);
    field.scale.set(w / 6, Math.min(1, w / 4, d / 4), d / 5);
    for (let i = 0; i < 8; i++) {
      const x = -2.62 + i * 0.75;
      const len = i < 4 ? 2.3 : 4.55;
      add(
        field,
        i % 2 ? 0x779232 : 0x98b342,
        x,
        0.12,
        2.29 - len / 2,
        0.56,
        0.25,
        len,
      );
      add(
        field,
        (o.level || 1) > 1 ? 0xffce54 : 0xc2da58,
        x,
        0.28,
        2.29 - len / 2,
        0.21,
        0.11,
        len,
      );
    }
    add(field, 0xbc5036, -1.62, 0.7, -1.28, 1.85, 1.4, 1.8);
    add(field, TRIM, -1.62, 0.53, -0.36, 0.86, 1.06, 0.08);
    for (const sign of [-1, 1])
      add(
        field,
        0x404e56,
        -1.62 + 0.53 * sign,
        1.61,
        -1.28,
        1.26,
        0.15,
        2.08,
      ).rotation.z = -sign * 0.52;
    add(field, 0xd8ddcf, -0.35, 0.91, -1.53, 0.67, 1.82, 0.67, pole);
    add(field, 0x586572, -0.35, 1.99, -1.53, 0.8, 0.41, 0.8, cone);
    return g;
  }
  if (o.lotD >= 5 && o.lotW >= (t === "flat" && !o.roomsPerFloor ? 3 : 5)
      && ["flat", "company", "factory"].includes(t)) {
    const { yard,x,z,span,depth,scaleY,drive,path,factory } = estate(o);
    b.add(yard);
    const shell = model({...o, lotW:undefined, lotD:undefined, shell:true}).children[0];
    shell.position.set(x,0.06,z);
    shell.scale.set(span/ITEMS[t].w, scaleY, depth/ITEMS[t].d);
    // Bridge the setback between the reserved lot and the sidewalk, even
    // when the level foundation sits above a sloping street.
    if (o.roadId) {
      const apron = (u,width,color) => {
        const run=0.72, v=d/2+run;
        const delta=height(o.x+c*u+s*v,o.z-s*u+c*v)+0.18-b.position.y-0.07;
        const slab=add(b,color,u,0.047+delta/2,d/2+run/2,
          width,0.05,Math.hypot(run,delta));
        slab.rotation.x=-Math.atan2(delta,run);
      };
      apron(drive,factory ? 1.55 : 1.09,factory ? 0x666b6e : 0xbcb8ab);
      if (!factory) apron(path,0.44,0xbcb8ab);
    }
    b.add(shell);
    return g;
  }
  if (w < 2 && (t === "factory" || t === "company")) {
    // Build in bays along the lot, keeping doors and floors at street scale.
    const office = t === "company";
    const bays = Math.max(1, Math.floor(d * 0.8));
    const length = Math.min(d * 0.72, bays * 1.05);
    const front = d / 2 - Math.min(0.48, d * 0.17);
    const mid = front - length / 2;
    const levels = office ? Math.min(5, 2 + Math.floor(d / 4)) + (o.level || 1) - 1 : 1;
    const floor = office ? 0.61 : 0.92;
    const top = 0.08 + levels * floor;
    const frame = 0x37434a;
    const panel = (color, x, y, z, width, height, depth) =>
      add(b, color, x, y, z, width, height, depth, box, color === GLASS);
    panel(0x969691, 0, -0.15, 0, w, 0.46, d);
    panel(office ? 0x77888d : 0x986851, 0, (top + 0.08) / 2, mid, 0.84, top - 0.08, length);
    for (let i = 0; i < levels; i++) {
      const y = 0.08 + floor * (i + 1);
      panel(office ? 0xd2cfc4 : frame, 0, y, mid, 0.91, 0.065, length + 0.06);
      for (let j = 0; j < bays; j++) {
        const span = length / bays;
        const z = front - (j + 0.5) * span;
        panel(GLASS, 0, y - 0.26, z, 0.854, office ? 0.39 : 0.2, span * 0.83);
        panel(frame, 0, y - floor / 2, z - span * 0.46, 0.88, floor, 0.035);
      }
      if (office) {
        panel(GLASS, 0, y - 0.29, front, 0.74, i ? 0.4 : 0.56, 0.026);
        for (const x of [-0.14, 0.14])
          panel(frame, x, y - 0.3, front + 0.019, 0.025, 0.56, 0.028);
      }
    }
    panel(frame, 0, top + 0.039, mid, 0.84, 0.024, length);
    panel(0xadb3af, -0.16, top + 0.13, mid, 0.33, 0.16, 0.37);
    panel(frame, -0.16, top + 0.22, mid, 0.25, 0.024, 0.28);
    if (office) {
      panel(frame, 0, 0.62, front + 0.07, 0.81, 0.04, 0.16);
    } else {
      if (o.level >= 2)
        panel(frame, 0, 0.81, front + 0.075, 0.78, 0.045, 0.15);
      if (o.filters)
        add(b, 0xb0bdbb, 0.25, top + 0.32, mid, 0.26, 0.38, 0.26, pole);
      panel(frame, 0, 0.41, front, 0.67, 0.67, 0.05);
      for (let i = 0; i < 6; i++)
        panel(0xabb2b0, 0, 0.14 + i * 0.1, front + 0.03, 0.58, 0.09, 0.02);
      add(b, frame, 0.25, top + 0.31, mid, 0.13, 0.62, 0.13, pole);
      add(b, 0xb6b6ae, 0.25, top + 0.6, mid, 0.16, 0.07, 0.16, pole);
      for (let j = 1; j < bays; j++)
        panel(0x94afb6, 0, top + 0.074, front - j * length / bays, 0.69, 0.05, 0.24);
    }
    return g;
  }
  if (venues[t]) {
    b.add(stage(o));
    return g;
  }
  if (t === "company" || o.roomsPerFloor) {
    const urban = sub(b, 0, 0, 0);
    urban.scale.set(w / 6, 1, d / 6);
    skyline(o, urban, (...params) => add(urban, GLASS, ...params, box, true));
    return g;
  }
  if (t === "shelter") {
    b.add(bunkerModel());
    return g;
  }
  dress(b, o);
  if (["company", "factory", "firehouse", "pump"].includes(t)) {
    add(b, 0x7a868b, 0, -0.54, 0, w, 1.1, d);
    const color = {
      company: 0x266482,
      factory: [0x985941,0x88867c,0x58727b,0x845148][Math.floor(Math.abs(o.x*0.37+o.z*0.23))%4],
      firehouse: 0xc33735,
      pump: 0x338acc,
    }[t];
    const levels = t === "company" ? 6 : t === "factory" ? 2 : 1;
    for (let i = 0; i < levels; i++) {
      const y = i * 1.66;
      add(b, color, 0, y + 0.85, -0.2, w - 0.6, 1.68, d - 0.9);
      add(b, TRIM, 0, y + 1.69, -0.2, w - 0.35, 0.14, d - 0.68);
      for (const side of [-1, 1]) {
        add(
          b,
          GLASS,
          side * (w / 2 - 0.29),
          y + 0.97,
          -0.2,
          0.06,
          0.74,
          d - 1.4,
          box,
          true,
        );
        for (let j = -1; j <= 1; j++)
          add(
            b,
            GLASS,
            j * w * 0.26,
            y + 0.95,
            -0.2 + side * (d / 2 - 0.44),
            w * 0.22,
            0.76,
            0.06,
            box,
            true,
          );
      }
    }
    add(b, DARK, 0, 0.72, d / 2 - 0.56, w * 0.33, 1.45, 0.2);
    add(b, 0xffca61, 0, 1.51, d / 2 - 0.35, w * 0.46, 0.16, 0.65);
    for (const x of [-1, 1]) {
      add(
        b,
        DARK,
        x * (w / 2 - 0.42),
        0.83 * levels,
        d / 2 - 0.6,
        0.17,
        1.66 * levels,
        0.34,
      );
      add(b, 0x91a4ab, x * 0.76, levels * 1.66 + 0.24, 0.5, 1, 0.32, 0.74);
    }
    if (t === "factory") {
      for (const x of [-2, 0, 2]) {
        add(b, 0x647484, x, 3.95, -1.55, 0.7, 4.3, 0.7, pole);
        add(b, 0xffe9d8, x, 5.55, -1.55, 0.74, 0.5, 0.74, pole);
        add(b, 0xe75637, x, 6, -1.55, 0.78, 0.4, 0.78, pole);
      }
    } else if (t === "company") {
      add(b, 0x374e61, 0, 10.45, 0, 3, 0.95, 3);
      add(b, TRIM, 0.8, 11, 0, 0.11, 2.7, 0.11);
      add(b, 0xff5742, 0.8, 12.4, 0, 0.23, 0.24, 0.23, ball, true);
    } else if (t === "pump") {
      add(b, 0x9ed8ec, 0, 2.2, 0, 1.76, 1.27, 1.76, pole);
      add(b, color, 0, 2.88, 0, 1.93, 0.22, 1.93, pole);
    } else {
      add(b, color, 0, 2.12, 0, 1.85, 0.91, 0.38);
      add(b, TRIM, 0, 2.12, 0.2, 1.15, 0.2, 0.05);
      add(b, TRIM, 0, 2.12, 0.2, 0.21, 0.76, 0.05);
    }
    return g;
  }
  if (["flat", "parking", "park", "store"].includes(t))
    add(b, 0x8d8275, 0, -1, 0, w, 2, d);
  if (t === "bank") {
    add(b, 0x9a9a91, 0, -0.48, 0, w, 1, d);
    add(b, 0x1a5063, 0, 1.62, -0.44, 4.54, 3.2, 2.82);
    for (const side of [-1, 1]) {
      add(b, GLASS, side * 2.28, 1.61, -0.38, 0.04, 1.8, 2.23, box, true);
      add(b, 0x65a2ac, side * 0.36, 1.12, 1.01, 0.68, 2.1, 0.05, box, true);
      add(b, TRIM, side * 0.78, 1.44, 1.51, 0.31, 2.72, 0.31, pole);
      add(b, TRIM, side * 2, 1.44, 1.51, 0.31, 2.72, 0.31, pole);
      add(b, 0xf3bf5f, side * 1.5, 1.37, 1.1, 0.65, 1.1, 0.24);
      add(b, DARK, side * 1.5, 1.54, 1.24, 0.45, 0.34, 0.04);
    }
    add(b, TRIM, 0, 2.88, 0, 4.9, 0.25, 3.99);
    add(b, 0x165466, 0, 3.27, 0, 4.68, 0.61, 3.75);
    add(b, 0xf3bd56, 0, 3.63, 0, 4.9, 0.18, 3.95);
    add(b, 0xf9c24c, 0, 3.27, 1.95, 0.96, 0.15, 0.96, pole, true).rotation.x =
      Math.PI / 2;
    add(b, 0x245968, 0, 3.27, 2.06, 0.43, 0.43, 0.07).rotation.z = Math.PI / 4;
    return g;
  }
  if (t === "landfill" || t === "graveyard") {
    const waste = t === "landfill";
    add(b, waste ? 0x765e47 : 0x79a56a, 0, -0.52, 0, w, 1.1, d);
    for (const side of [-1, 1]) {
      add(
        b,
        waste ? 0x81878b : 0x38684d,
        side * (w / 2 - 0.14),
        0.36,
        0,
        0.26,
        0.78,
        d,
      );
      if (!waste) tree(b, side * 2.06, -1.84, true);
    }
    const chunks = [];
    function instances(geo, color, prepare) {
      const mesh = new THREE.InstancedMesh(geo, mat(color), waste ? 18 : 12);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.load = true;
      const marker = new THREE.Object3D();
      for (let i = 0; i < mesh.count; i++) {
        prepare(marker, i, mesh);
        marker.updateMatrix();
        mesh.setMatrixAt(i, marker.matrix);
      }
      mesh.computeBoundingSphere();
      b.add(mesh);
      chunks.push(mesh);
    }
    if (waste) {
      instances(ball, 0xffffff, (p, i, m) => {
        const k = (i * 7) % 18,
          h = 0.64 + (k % 5) * 0.21;
        p.position.set(
          ((k % 6) - 2.5) * 0.91,
          h * 0.37,
          (Math.floor(k / 6) - 1) * 1.3,
        );
        p.scale.set(1.35, h, 1.5);
        m.setColorAt(
          i,
          new THREE.Color([0x68574b, 0xa99576, 0x697e76, 0x9b624c][i % 4]),
        );
      });
      // Weighbridge, striped gate and a small attended booth.
      add(b, 0x455762, 0, 0.09, 2.37, 3.2, 0.1, 0.96);
      add(b, 0xf6b231, -2.35, 0.74, 2.22, 1.24, 1.42, 1.14);
      add(b, 0x254658, -2.35, 0.98, 2.81, 1.04, 0.48, 0.06);
      add(b, 0x34434b, -2.35, 1.5, 2.22, 1.45, 0.18, 1.36);
      add(b, TRIM, 0, 0.82, 2.73, 3.35, 0.15, 0.13);
      for (const x of [-1.25, -0.4, 0.4, 1.25])
        add(b, 0xe34b31, x, 0.82, 2.73, 0.44, 0.16, 0.15);
    } else {
      add(b, 0xdad0b1, 0, 0.08, 0, 0.88, 0.06, d);
      for (const x of [-0.62, 0.62])
        add(b, 0x38734b, x, 0.22, 0.4, 0.17, 0.37, 4.1);
      const markers = (p, i) =>
        p.position.set(
          [-1.9, -0.99, 0.99, 1.9][i % 4],
          0.45,
          Math.floor(i / 4) * 1.15 - 0.68,
        );
      instances(bevel, 0xd8d6cc, (p, i) => {
        markers(p, i);
        p.scale.set(0.54, 0.78, 0.21);
      });
      instances(box, 0x767e80, (p, i) => {
        markers(p, i);
        p.position.y = 0.15;
        p.position.z += 0.1;
        p.scale.set(0.69, 0.2, 0.5);
      });
      instances(ball, 0xf9bd50, (p, i) => {
        markers(p, i);
        p.position.y = 0.32;
        p.position.z += 0.27;
        p.scale.set(0.2, 0.24, 0.17);
      });
      if (o.wall) {
        add(b, 0x7b817f, 0, 0.89, -1.96, 3.5, 1.7, 0.34);
        add(b, 0xded7c0, 0, 1.79, -1.96, 3.76, 0.18, 0.58);
        for (let i = -3; i <= 3; i++)
          for (const y of [0.49, 0.98, 1.47])
            add(b, 0xbfa474, i * 0.46, y, -1.77, 0.37, 0.35, 0.06);
      }
    }
    g.userData.updateLoad = (f) => {
      for (const mesh of chunks)
        mesh.count = Math.min(
          mesh.instanceMatrix.count,
          Math.ceil(f * mesh.instanceMatrix.count),
        );
    };
    g.userData.updateLoad(
      waste
        ? (o.stored || 0) / (6000 * (o.level || 1) * (o.collectionScale || 1))
        : ((o.memorials?.length || 0) + (o.localPlots || 0)) /
            (30 * (o.level || 1)),
    );
    return g;
  }
  if (["busstop", "busstand", "metro", "rail"].includes(t)) {
    const bus = t.startsWith("bus"),
      rail = t === "rail",
      color = bus ? 0xffb324 : rail ? 0x548dff : 0x21d3ba;
    add(b, 0x89989d, 0, -0.12, 0, w, 0.55, d);
    const y = rail ? 4.48 - b.position.y : 0;
    if (rail) {
      for (const x of [-1.8, 1.8])
        add(b, 0x839098, x, y * 0.5, 0, 0.54, y, 0.8);
      add(b, 0xaab6bd, 0, y, 0, w, 0.26, d);
      add(b, GLASS, 0, y * 0.5, 1, y * 0.26, y, 0.69, box, true);
    }
    if (!bus) {
      for (const side of [-1, 1])
        add(b, TRIM, side * (w / 2 - 0.16), y + 1.01, d * 0.32, 0.1, 1.97, 0.1);
      for (let i = -2; i <= 2; i++)
        add(b, DARK, i * w * 0.17, y + 2.14, 0, 0.055, 0.115, d - 0.05);
    }
    if (!bus && !rail) {
      add(b, DARK, 0, 0.2, 0, 1.62, 0.15, 2);
      for (let i = 0; i < 6; i++)
        add(b, 0xa4b3bb, 0, 0.28 + i * 0.078, 0.87 - i * 0.24, 1.48, 0.08, 0.2);
      for (const side of [-1, 1])
        add(b, GLASS, side * 0.92, 0.57, 0, 0.12, 0.8, 1.9);
    }
    for (const side of [-1, 1]) {
      add(b, DARK, side * (w / 2 - 0.16), y + 0.99, -d * 0.32, 0.11, 1.9, 0.11);
      if (!rail)
        add(
          b,
          0x4f7d87,
          side * (w / 2 - 0.14),
          0.85,
          -0.08,
          0.09,
          1.14,
          d * 0.49,
        );
    }
    add(b, DARK, 0, y + 1.91, 0, w + 0.06, 0.16, d);
    add(b, color, 0, y + 2.04, 0, w + 0.16, 0.12, d + 0.1);
    add(b, TRIM, 0, y + 1.79, d * 0.39, w * 0.68, 0.055, 0.08, box, true);
    add(b, color, w * 0.38, y + 1.41, d * 0.34, 0.45, 0.52, 0.1);
    add(b, DARK, w * 0.38, y + 1.44, d * 0.34 + 0.065, 0.28, 0.15, 0.04);
    if (bus) {
      for (let i = -1; i <= 1; i++)
        add(b, 0x325467, i * w * 0.25, 2.13, 0, w * 0.22, 0.045, d * 0.72);
      add(b, 0x305364, 0, 0.99, -d * 0.37, w - 0.3, 1.44, 0.07);
      add(b, WOOD, 0, 0.52, -0.06, w - 0.55, 0.14, 0.38);
      for (const x of [-0.32, 0.32])
        add(b, DARK, x, 0.3, -0.06, 0.09, 0.43, 0.24);
      if (t === "busstand") {
        add(b, DARK, -1.25, 1.28, -0.56, 1.05, 0.61, 0.11);
        for (let i = 0; i < 3; i++)
          add(
            b,
            0xffce54,
            -1.25,
            1.12 + i * 0.15,
            -0.49,
            0.78,
            0.047,
            0.03,
            box,
            true,
          );
      }
    }
    return g;
  }
  if (t === "university") {
    add(b, 0xaaa698, 0, -0.4, 0, w, 1, d);
    add(b, 0xa65943, 0, 2, -0.6, 7.7, 4, 4.35);
    for (const x of [-3.2, -2.36, -1.52, 0, 1.52, 2.36, 3.2])
      for (const y of [1, 2.4, 3.46]) {
        add(b, TRIM, x, y, 1.59, 0.73, 0.89, 0.16);
        add(b, GLASS, x, y, 1.7, 0.55, 0.72, 0.1, box, true);
      }
    for (let i = 0; i < 4; i++)
      add(
        b,
        TRIM,
        0,
        0.16 + i * 0.12,
        2.35 - i * 0.11,
        3.6 - i * 0.16,
        0.16,
        1.28 - i * 0.16,
      );
    for (const x of [-1.35, -0.6, 0.6, 1.35])
      add(b, TRIM, x, 1.67, 2.36, 0.32, 2.2, 0.32, pole);
    add(b, TRIM, 0, 2.89, 2.24, 3.5, 0.33, 1.39);
    for (const x of [-2.7, 2.7]) {
      add(b, 0x9d624a, x, 0.32, 2.44, 1.75, 0.5, 0.71);
      for (const dx of [-0.55, 0, 0.55])
        add(b, 0x4e965e, x + dx, 0.76, 2.44, 0.81, 0.88, 0.75, ball);
    }
    add(b, 0x294659, 0, 4.16, -0.6, 7.95, 0.32, 4.6);
    add(b, 0xa65943, 0, 4.72, -0.22, 1.63, 1.25, 1.6);
    add(b, TRIM, 0, 4.81, 0.63, 0.88, 0.88, 0.11, ball);
    add(b, DARK, 0, 4.94, 0.7, 0.06, 0.32, 0.04);
    add(b, DARK, 0.13, 4.81, 0.7, 0.3, 0.06, 0.04);
    add(b, 0x287876, 0, 5.38, -0.22, 1.8, 1.5, 1.8, ball);
    add(b, 0xffcd60, 0, 6.18, -0.22, 0.12, 0.56, 0.12, pole);
    return g;
  }
  if (t === "school" || t === "clinic") {
    const school = t === "school";
    add(b, 0x737c86, 0, -0.5, 0, w, 1, d);
    add(b, school ? 0xcc7956 : 0xeef4ee, 0, 1.62, -0.28, w - 0.4, 3.24, d - 1);
    add(
      b,
      school ? 0x375675 : 0x248e96,
      0,
      3.3,
      -0.28,
      w - 0.13,
      0.26,
      d - 0.61,
    );
    for (const x of [-1, 0, 1])
      for (const y of [0.97, 2.46]) {
        add(
          b,
          GLASS,
          (x * (w - 0.8)) / 3,
          y,
          d / 2 - 0.74,
          (w - 1.6) / 3,
          0.96,
          0.14,
          box,
          true,
        );
      }
    add(b, DARK, 0, 0.85, d / 2 - 0.61, 1, 1.7, 0.15);
    if (school) {
      for (const side of [-1, 1]) {
        add(b, TRIM, side * 2.57, 1.6, 1.77, 0.23, 3.28, 0.33);
        add(
          b,
          0x364d5f,
          side * 1.35,
          3.56,
          -0.07,
          1.57,
          0.15,
          1.38,
        ).rotation.x = 0.14;
      }
      add(b, 0xecac4e, 0, 1.83, 1.97, 1.68, 0.14, 0.97);
      add(b, 0x959c9b, 0, 0.14, 2.16, 1.66, 0.28, 0.6);
      add(b, TRIM, 0, 3.78, 0, 1.04, 1.04, 0.33);
      add(b, DARK, 0, 3.96, 0.18, 0.07, 0.4, 0.05);
      add(b, DARK, 0.15, 3.78, 0.18, 0.33, 0.07, 0.05);
    } else {
      add(b, 0x148374, 0, 3.74, 0.2, 1.65, 0.45, 0.4);
      add(b, 0x148374, 0, 3.74, 0.2, 0.45, 1.53, 0.4);
    }
    return g;
  }
  if (["water", "solar", "recycling"].includes(t)) {
    add(b, 0x849590, 0, -0.5, 0, w, 1, d);
    if (o.generator) {
      add(b, 0x3d525e, 0, 0.22, 0, 4.8, 0.44, 3.7);
      add(b, 0xeab646, 0, 1.35, 0, 4.45, 2.3, 3.18);
      add(b, DARK, 0, 2.56, 0, 4.65, 0.2, 3.4);
      for (const x of [-1.4, 0, 1.4]) {
        add(b, DARK, x, 1.4, 1.61, 1.1, 1.63, 0.08);
        for (let i = 0; i < 6; i++)
          add(b, 0x657782, x, 0.8 + i * 0.24, 1.68, 1, 0.1, 0.1);
      }
      for (const x of [-1.25, 1.25]) {
        add(b, 0x647988, x, 3.15, -0.65, 0.48, 1.2, 0.48, pole);
        add(b, DARK, x, 3.78, -0.65, 0.62, 0.18, 0.62, pole);
      }
    } else if (o.regional) {
      // Shared pump/inverter hall and clerestory windows.
      const accent = t === "water" ? 0x008fa8 : 0xe99d32;
      add(b, 0xe6e3d9, 0, 1, -2, 7.5, 2, 1.6);
      add(b, accent, 0, 2, -2, 7.7, 0.22, 1.8);
      for (let i = -3; i <= 3; i++)
        add(b, 0x345766, i, 1.25, -1.17, 0.83, 0.66, 0.09);
      if (t === "water") {
        for (const x of [-1.9, 1.9]) {
          add(b, 0xc5d4d7, x, 0.66, 0.89, 3.55, 1.32, 3.55, pole);
          add(b, 0x219ec3, x, 1.33, 0.89, 3.18, 0.05, 3.18, pole);
          add(b, TRIM, x, 1.47, 0.89, 0.24, 0.32, 0.24, pole);
          add(b, 0xf2b34a, x, 1.65, 0.89, 3.56, 0.11, 0.16);
          add(b, accent, x, 0.43, 2.68, 0.38, 0.86, 0.36, pole);
        }
        for (const x of [-2.9, -2.2])
          add(b, 0x98b9bf, x, 2.65, -2, 0.55, 1.1, 0.55, pole);
      } else {
        for (const x of [-2.8, -0.94, 0.94, 2.8]) {
          for (const z of [-0.36, 1, 2.36]) {
            add(b, DARK, x, 0.46, z, 0.16, 0.92, 0.16);
            const rack = sub(b, x, 0.97, z);
            rack.rotation.x = 0.45;
            add(rack, TRIM, 0, 0, 0, 1.8, 0.12, 1.28);
            for (const dx of [-0.42, 0.42])
              add(rack, 0x214b88, dx, 0.08, 0, 0.78, 0.06, 1.16);
          }
        }
        for (const x of [-2.7, 2.7]) {
          add(b, DARK, x, 3, -2, 0.16, 2, 0.16);
          for (const y of [3.1, 3.75])
            add(b, accent, x, y, -2, 1.7, 0.14, 0.14);
        }
      }
    } else if (t === "water") {
      for (const x of [-0.85, 0.85])
        for (const z of [-0.85, 0.85]) add(b, TRIM, x, 1.6, z, 0.19, 3.2, 0.19);
      add(b, 0x297eaf, 0, 3.48, 0, 2.73, 1.9, 2.73, pole);
      add(b, TRIM, 0, 3.7, 0, 2.78, 0.34, 2.78, pole);
      add(b, 0x64c3d8, 0, 4.62, 0, 2.96, 0.5, 2.96, cone);
      add(b, 0x58bbe7, 0, 1.38, 0, 0.36, 2.8, 0.36, pole);
      add(b, 0x25637c, 0, 0.57, 1.24, 1.4, 1.14, 0.5);
    } else if (t === "solar") {
      for (const z of [-0.92, 0.92])
        for (const side of [-1, 1]) {
          add(b, DARK, side * 1.16, 0.47, z, 0.14, 0.9, 0.14);
          const panel = sub(b, side * 1.16, 1, z);
          panel.rotation.x = 0.38;
          add(panel, TRIM, 0, 0, 0, 2.18, 0.12, 1.61);
          for (const x of [-0.7, 0, 0.7])
            for (const v of [-0.38, 0.38])
              add(panel, 0x214b88, x, 0.07, v, 0.66, 0.045, 0.71);
        }
    } else {
      add(b, 0x337663, 0, 0.92, -0.61, 3.7, 1.8, 1.42);
      add(b, 0xe6edc1, 0, 1.9, -0.55, 3.92, 0.24, 1.75);
      for (const i of [-1, 0, 1]) {
        add(
          b,
          [0x335e92, 0x46aa65, 0xe4a436][i + 1],
          i * 1.15,
          0.49,
          0.74,
          0.98,
          0.98,
          1.09,
        );
        add(b, DARK, i * 1.15, 1, 0.74, 1.06, 0.1, 1.16);
      }
    }
    return g;
  }
  if (t === "flat") {
    if (!o.shell) garden(b, o, w, d);
    if (w < 2) {
      cottage(b, o, d, (x, y, z, width, height) => {
        const pane = add(b, GLASS, x, y, z, width, height, 0.015, box, true);
        pane.userData.essential = true;
      });
      return g;
    }
    const house = sub(b, 0, 0, 0);
    // A larger plot adds garden space instead of inflating the roof.
    const span = Math.min(w, 5.8 + ((o.style || 0) % 3) * 0.45),
      depth = Math.min(d, 5.4 + ((o.style || 0) % 4) * 0.38);
    house.position.z = (d - depth) / 2;
    house.scale.set(
      span / 5,
      Math.min(1.15, Math.max(0.77, span / 5)),
      depth / 5,
    );
    if (!o.roomsPerFloor && o.style >= 2 && o.style <= 6) {
      home(house, o, (x, y, z, w, h, d = 0.025) =>
        add(house, GLASS, x, y, z, w, h, d, box, true),
      );
    } else {
      flat(house, o);
      facade(house, o);
      if (!o.roomsPerFloor) {
        for (let i = 0; i < 3; i++)
          add(house, 0xd5ccba, -0.89, 0.27, 1.89 + 0.21 * i, 0.81, 0.06, 0.17);
        for (const x of [-2.04, 2.04])
          for (const z of [-1.48, -0.7, 0.08, 0.86])
            add(house, 0x4a8357, x, 0.37, z, 0.54, 0.58, 0.86, ball);
        add(house, DARK, 0.12, 0.56, 2.24, 0.067, 0.91, 0.067);
        add(house, 0xc74a39, 0.12, 1.01, 2.24, 0.32, 0.23, 0.31);
      }
      if (o.lotW > 5 && !o.roomsPerFloor) {
        add(house, 0x2c5858, 0.8, 1.48, 2.15, 2.55, 0.14, 0.68);
        for (const x of [-0.32, 1.92])
          add(house, TRIM, x, 0.85, 2.36, 0.11, 1.28, 0.11);
        add(house, WOOD, 0.8, 0.27, 2.18, 2.55, 0.1, 0.53);
      }
      for (const x of [-1.83, 1.83]) {
        add(house, 0x437d54, x, 0.39, 2.13, 0.8, 0.44, 0.46, ball);
      }
    }
    if (o.rich) {
      const boundary = sub(b, 0, 0, 0);
      boundary.scale.set(w / 5, 1, d / 5);
      for (const side of [-1, 1]) {
        add(boundary, 0x206053, side * 2.39, 0.32, 0, 0.22, 0.63, 4.9);
        add(boundary, 0x324653, side * 2.28, 0.53, 2.3, 0.32, 1.1, 0.32);
        add(
          boundary,
          0xffce75,
          side * 2.28,
          1.1,
          2.3,
          0.33,
          0.18,
          0.33,
          box,
          true,
        );
      }
      add(boundary, 0x253b51, 1.4, 1.36, 2.27, 1.1, 0.28, 0.17);
      add(boundary, 0xe9bc72, 1.4, 1.36, 2.38, 0.84, 0.08, 0.03, box, true);
    }
  }
  if (o.unlock && !o.units) {
    for (const side of [-1, 1]) {
      add(
        b,
        0x18536a,
        side * (w / 2 - 0.22),
        1.75,
        d / 2 - 0.22,
        0.13,
        3.5,
        0.13,
      );
      add(b, 0xf4b355, side * (w / 2 - 0.22), 3, d / 2 - 0.22, 0.54, 1, 0.1);
    }
  }
  if (t === "parking") {
    add(b, 0x5b616a, 0, 0.04, 0, w, 0.08, d);
    const n = facility(o).capacity;
    for (let i = 0; i <= n; i++)
      add(b, 0xffffff, -2.3 + (i * 4.6) / n, 0.09, 0, 0.04, 0.02, 2.6);
  }
  if (t === "park" && o.unlock === 100000) {
    add(b, 0x4b878c, 0, 0.25, 0, 6, 0.5, 6, pole);
    for (let i = 0; i < 9; i++) {
      const width = 3.3 - i * 0.26;
      add(b, 0x267487, 0, 1.6 + i * 2.25, 0, width, 2.25, width).rotation.y =
        i * 0.14;
      add(
        b,
        0xffcf72,
        0,
        2.72 + i * 2.25,
        0,
        width + 0.16,
        0.15,
        width + 0.16,
        box,
        true,
      ).rotation.y = i * 0.14;
    }
    add(b, 0xffdb88, 0, 22.6, 0, 0.65, 4, 0.65, cone, true);
  } else if (t === "park" && o.special === "Clocktower Square") {
    const stone = 0xe1d2b4, copper = 0x347471, brass = 0xf2bc5e;
    add(b, 0xc3b9aa, 0, 0.05, 0, w, 0.1, d);
    for (const side of [-1, 1]) {
      for (const z of [-2.45, 2.45]) {
        add(b, 0x73905a, side * 2.45, 0.14, z, 1.75, 0.13, 1.75);
        tree(b, side * 2.45, z, true);
      }
      bench(b, side * 2.15, 0.65, -side * Math.PI / 2);
      add(b, stone, side * 1.48, 0.12, 0, 0.18, 0.04, d);
    }
    add(b, stone, 0, 0.22, -0.4, 2.45, 0.26, 2.45, pole);
    add(b, 0x9c5941, 0, 2.12, -0.4, 1.26, 3.6, 1.26);
    for (const y of [0.52, 2.45, 3.92])
      add(b, stone, 0, y, -0.4, 1.51, 0.16, 1.51);
    for (let i = 0; i < 4; i++) {
      const face = sub(b, 0, 3.18, -0.4);
      face.rotation.y = i * Math.PI / 2;
      add(face, brass, 0, 0, 0.66, 1.03, 0.09, 1.03, pole).rotation.x = Math.PI / 2;
      add(face, 0xffedc0, 0, 0, 0.72, 0.89, 0.06, 0.89, pole, true).rotation.x = Math.PI / 2;
      add(face, DARK, 0.09, 0.14, 0.77, 0.052, 0.39, 0.035).rotation.z = -0.57;
      add(face, DARK, -0.12, 0.04, 0.77, 0.28, 0.065, 0.035).rotation.z = -0.32;
    }
    add(b, copper, 0, 4.96, -0.4, 2.18, 2, 2.18, cone);
    add(b, brass, 0, 5.98, -0.4, 0.24, 0.24, 0.24, ball);
  } else if (t === "park") {
    add(b, 0x8fbf6a, 0, 0.05, 0, w, 0.1, d);
    add(b, 0xd8c3a0, 0, 0.11, 0, 1, 0.03, d);
    tree(b, -2.6, -2.6);
    tree(b, 2.6, 2.5, true);
    tree(b, -2.6, 2.6, true);
    bench(b, -1.2, 1, Math.PI / 2);
    bench(b, 1.2, 1, -Math.PI / 2);
    add(b, 0xd6cfc0, 0, 0.25, -0.3, 1.6, 0.4, 1.6, pole);
    add(b, 0x7fc3d6, 0, 0.47, -0.3, 1.35, 0.05, 1.35, pole);
    add(b, 0xd6cfc0, 0, 0.75, -0.3, 0.25, 0.7, 0.25, pole);
    for (const x of [1.2, 2.8])
      for (const z of [-0.4, 0.4])
        add(b, 0xc4553d, x, 0.9, -2 + z, 0.1, 1.8, 0.1, pole).rotation.x =
          -z * 0.4;
    add(b, 0xc4553d, 2, 1.75, -2, 1.8, 0.1, 0.1);
    for (const x of [1.6, 2.4]) {
      add(b, DARK, x, 1.15, -2, 0.04, 1.2, 0.04);
      add(b, 0xf2b84b, x, 0.55, -2, 0.45, 0.08, 0.3);
    }
    add(b, 0x3f8f9c, -2, 0.7, -1.4, 0.6, 0.1, 1.8).rotation.x = 0.55;
    add(b, WOOD, -2, 0.6, -2.4, 0.6, 1.2, 0.4);
  }
  if (t === "store") {
    const shop = sub(b, 0, 0, 0);
    facade(shop, o);
    if (o.special === "Hotel") {
      for (let i=0;i<3;i++) {
        const y=3.6+i*1.42;
        add(shop,0xc2b6a1,0,y,-0.32,4.65,1.42,2.86);
        add(shop,TRIM,0,y+0.7,-0.32,4.8,0.1,3);
        for (let j=-2;j<=2;j++) add(shop,GLASS,j*0.87,y,1.13,0.62,0.9,0.05,box,true);
      }
    } else if (o.special === "Vegetable shop" || o.special === "Fruit shop") {
      for (let i=0;i<3;i++) {
        const x = -1.95 + i*0.56;
        add(shop,WOOD,x,0.26,1.55,0.53,0.52,0.55);
        for (const dx of [-0.13,0.13])
          add(shop,o.shopStyle===1 ? 0x76a648 : 0xe38332,x+dx,0.58,1.55,0.25,0.27,0.35,ball);
      }
    }
    shop.scale.set(w / 5, 1, d / 3.9);
    const tint = [0xc4553d, 0x247886, 0xe59632][o.shopStyle || 0];
    add(shop, 0x364e5e, 0, 2.37, -0.32, 4.88, 0.16, 2.96);
    for (const x of [-1.42, 1.42]) {
      add(shop, TRIM, x, 2.59, -0.6, 0.94, 0.38, 0.87);
      add(shop, DARK, x, 2.8, -0.6, 0.61, 0.07, 0.61, pole);
    }
    add(shop, tint, 0, 2.29, 1.15, 4.75, 0.26, 0.24);
    for (const x of [-1.9, 1.9]) add(shop, TRIM, x, 1, 1.13, 0.12, 2, 0.16);

    add(shop, 0x3f7f78, 0, 1.1, -0.3, 4.6, 2.2, 2.6);
    add(shop, TRIM, 0, 2.3, -0.3, 4.9, 0.24, 2.9);
    add(shop, 0x9fd0d8, -0.8, 0.95, 1.02, 2.4, 1.3, 0.05, box, true);
    // Place the checkout at the curb even on deep or very narrow lots.
    const counter = sub(b, 0, 0, d / 2 - 0.36);
    counter.scale.x = Math.min(1, w * 0.8);
    add(counter, 0x367570, 0, 0.32, 0, 0.87, 0.64, 0.44);
    add(counter, 0xefcb90, 0, 0.65, 0, 0.96, 0.09, 0.51);
    add(counter, 0x263f4a, 0.23, 0.79, 0, 0.08, 0.2, 0.09);
    add(counter, 0x233a49, 0.23, 0.94, 0.025, 0.31, 0.23, 0.07).rotation.x =
      -0.25;
    add(
      counter,
      0x63ecda,
      0.23,
      0.95,
      0.068,
      0.23,
      0.13,
      0.025,
      box,
      true,
    ).rotation.x = -0.25;
    add(shop, 0x704b39, 1.4, 0.85, 1.03, 0.8, 1.7, 0.06);
    for (let i = 0; i < 10; i++)
      add(
        shop,
        i % 2 ? TRIM : tint,
        -2.07 + i * 0.46,
        1.8,
        1.35,
        0.46,
        0.08,
        0.8,
      ).rotation.x = 0.3;
    add(shop, 0xf2b84b, 0, 2.75, 0.9, 2.4, 0.6, 0.12, box, true);
    for (const x of [-2.32, 2.32])
      add(shop, GLASS, x, 1.2, -0.3, 0.05, 0.8, 1.4, box, true);
    add(shop, 0x704b39, -1, 0.8, -1.62, 0.8, 1.6, 0.06);
    add(shop, WOOD, 1, 0.3, -1.9, 0.6, 0.6, 0.5);
    add(shop, 0x55705a, 1.8, 0.45, -1.9, 0.5, 0.9, 0.5, pole);
    for (let i = 0; i < 3; i++) {
      add(shop, WOOD, -1.9 + i * 0.6, 0.25, 1.45, 0.5, 0.3, 0.4);
      add(
        shop,
        [0xe8843c, 0xc4553d, 0x7aa84f][i],
        -1.9 + i * 0.6,
        0.45,
        1.45,
        0.4,
        0.2,
        0.3,
        ball,
      );
    }
  }
  if (t === "security") {
    add(b, 0x235f60, 0, 0.95, 0, 1.85, 1.95, 1.65);
    add(b, TRIM, 0, 2, 0, 2.25, 0.16, 2.05);
    add(b, GLASS, 0, 1.32, 0, 1.89, 0.8, 1.7, box, true);
    add(b, 0xf1b040, 0, 0.82, 0, 1.92, 0.13, 1.71);
    add(b, 0x2a4c52, 0.52, 2.33, 0, 0.1, 0.72, 0.1, pole);
    add(b, TRIM, 0.52, 2.7, 0.1, 0.32, 0.24, 0.54).rotation.x = 0.32;
    add(b, DARK, 0.52, 2.61, 0.38, 0.22, 0.17, 0.06);
  }
  if (t === "lamp") {
    b.add(
      miniature("street-lantern", (p) => {
        p("taper", DARK, 0, 0.27, 0, 0.34, 0.54, 0.34);
        p("tube", 0x344857, 0, 1.58, 0, 0.136, 2.64, 0.136);
        p("tube", 0xeeb449, 0, 0.62, 0, 0.16, 0.18, 0.16);
        p("block", DARK, 0, 2.9, 0.44, 0.13, 0.125, 1.04);
        p("block", DARK, 0, 2.65, 0.32, 0.082, 0.082, 0.82, -0.62);
        p("block", DARK, 0, 2.95, 0.99, 0.49, 0.14, 0.72);
        p("block", 0x648295, 0, 3.035, 0.99, 0.37, 0.055, 0.57);
      }),
    );
    const lens = add(
      b,
      0xfff0b0,
      0,
      2.828,
      0.99,
      0.51,
      0.13,
      0.73,
      box,
      o.cond !== 0,
    );
    lens.name = "Streetlight lens";
    lens.userData.essential = true;
  }
  if (t === "tree") tree(b, 0, 0, o.id.charCodeAt(o.id.length - 1) % 2);
  if (t === "bench") bench(b, 0, 0, 0);
  if (t === "fence")
    for (let x = -1.4; x <= 1.4; x += 0.35) {
      add(b, TRIM, x, 0.4, 0, 0.12, 0.8, 0.08);
      if (!x || x < 1.2) add(b, TRIM, x + 0.17, 0.55, 0, 0.36, 0.08, 0.05);
    }
  return g;
}

export function person(id, age, profile, uniform) {
  const g = resident(id, age, profile, uniform);
  const food = sub(g, 0, 0, 0);
  add(food, TRIM, 0, 0, 0, 0.42, 0.04, 0.42, pole);
  add(food, 0xff8530, 0, 0.08, 0, 0.28, 0.16, 0.28, ball);
  const umbrella = sub(g, 0, 0, 0);
  add(umbrella, DARK, 0.24, 1.18, 0, 0.035, 0.85, 0.035, pole);
  add(
    umbrella,
    [0x36a6bc, 0xf7bd40, 0xf06462][id % 3],
    0,
    1.68,
    0,
    1.25,
    0.34,
    1.25,
    cone,
  );
  add(umbrella, DARK, 0, 1.86, 0, 0.06, 0.09, 0.06, pole);
  return g;
}

// Batch identical static parts within each property, preserving picking and LOD.
export function batch(root, highway = false) {
  root.updateMatrixWorld(true);
  const groups = new Map(),
    inv = root.matrixWorld.clone().invert();
  root.traverse((m) => {
    if (!m.isMesh || m.userData.own || m.userData.load) return;
    const key = [
      // Cull long runs of highway furniture in sections.
      highway ? Math.floor(m.position.x / 72) : 0,
      !!m.userData.essential,
      m.geometry.id,
      m.material.id,
      Math.max(m.scale.x, m.scale.y, m.scale.z) > 0.65,
    ].join("/");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  });
  for (const parts of groups.values()) {
    if (parts.length < 2) continue;
    const first = parts[0],
      mesh = new THREE.InstancedMesh(
        first.geometry,
        first.material,
        parts.length,
      );
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.essential = first.userData.essential;
    mesh.userData.small = Math.max(...first.scale.toArray()) <= 0.65;
    parts.forEach((m, i) => {
      mesh.setMatrixAt(i, m.matrixWorld.premultiply(inv));
      m.removeFromParent();
    });
    root.add(mesh);
  }
  return root;
}

export function loadSack(m, bin, t) {
  let bag = m.userData.sack;
  if (!bin) {
    if (bag) bag.visible = false;
    return;
  }
  if (!bag) {
    bag = m.userData.sack = sub(m, 0, 0, 0);
    add(bag, 0x273140, 0, 0, 0, 0.46, 0.49, 0.43);
    add(bag, 0xf8ba52, 0, 0.26, 0, 0.18, 0.08, 0.17);
  }
  bag.visible = true;
  const f = Math.min(1, t.wait / 1.9),
    a = Math.atan2(bin.x - t.x, bin.z - t.z) - t.angle;
  const r = Math.hypot(bin.x - t.x, bin.z - t.z) * (1 - f);
  bag.position.set(
    Math.sin(a) * r,
    1.1 + 0.5 * f + 1.4 * Math.sin(Math.PI * f),
    Math.cos(a) * r - 1.1 * f,
  );
  bag.rotation.x = f * 4;
}
export function gesture(m, p, partner, time, moving) {
  const [left, right, body, head, , a, b, food, umbrella] = m.children;
  m.userData.pack.visible =
    p.plan === "In class" ||
    p.activity === "In class" ||
    (moving && p.plan === "Working");
  const { eyes, knees, elbows } = m.userData;
  eyes.visible = !p.simple;
  eyes.scale.y = Math.sin(time * 1.87 + p.id) > 0.996 ? 0.12 : 1;
  const jog = p.plan === "Jogging";
  const dance = ["Party", "Festival"].includes(p.activity);
  const phase = time * 5 + p.id,
    stride = Math.sin(time * (jog ? 14 : 10) + p.id);
  const arguing = p.activity === "Arguing",
    talk = p.activity === "Talking";
  const giving = p.activity === "Sharing food";
  const speaker = partner && p.id < partner.id === Math.sin(time * 2) > 0;
  const seated = p.seat && !moving;
  const beat = Math.sin(phase);
  if (partner && !moving)
    m.rotation.y = Math.atan2(partner.x - p.x, partner.z - p.z);
  m.rotation.z = dance ? 0.16 * beat : arguing ? 0.09 * beat : 0;
  m.rotation.x = arguing ? 0.12 + 0.1 * beat : 0;
  if (dance) m.position.y += Math.abs(beat) * 0.23;
  if (moving) m.position.y += Math.abs(stride) * 0.045;
  left.rotation.x = seated
    ? -1.5
    : moving
      ? stride * 0.63
      : dance
        ? 0.45 * beat
        : 0;
  right.rotation.x = seated ? -1.5 : -left.rotation.x;
  for (const [i, arm] of [a, b].entries()) {
    const swing = stride * (i ? -1 : 1);
    knees[i].rotation.x = seated
      ? 1.54
      : moving
        ? 0.08 + Math.max(0, swing) * (jog ? 1.08 : 0.52)
        : 0;
    elbows[i].rotation.x = moving
      ? jog
        ? -1.08
        : -0.3 - 0.18 * swing
      : seated
        ? -0.72
        : talk
          ? -0.45
          : -0.13;
    const sign = i ? 1 : -1;
    arm.rotation.z = dance ? sign * (2 + 0.5 * beat) : arguing ? sign * 0.5 : 0;
    arm.rotation.x = moving
      ? sign * stride * 0.65
      : dance
        ? 0.5 * beat
        : arguing
          ? -1.55 + sign * 0.7 * beat
          : giving
            ? -1.4 + 0.25 * beat
            : talk && speaker && i
              ? -1 + 0.5 * beat
              : p.activity === "Watching"
                ? -0.7
                : 0;
  }
  if (!moving && p.activity === "Stretching by the fountain") {
    a.rotation.z = -(2.48 + 0.33 * beat);
    b.rotation.z = -a.rotation.z;
    m.rotation.z = 0.22 * beat;
  }
  if (!moving && p.activity === "Checking in with the guard")
    b.rotation.z = 2.3 + 0.45 * beat;
  const nod = talk && !speaker ? 0.045 * Math.sin(phase * 1.6) : 0;
  body.rotation.y = moving ? 0.125 * stride : 0;
  head.position.y = 1.085 + nod + 0.008 * Math.sin(time * 3 + p.id);
  head.rotation.x = nod * 2 + (p.activity?.startsWith("Reading") ? 0.23 : 0);
  head.rotation.y = partner
    ? 0.035 * beat
    : moving
      ? 0.06 * stride
      : 0.18 * Math.sin(time * 1.3 + p.id);
  food.visible = Boolean(giving && partner && p.id < partner.id && !moving);
  const date = !moving && p.activity === "Eating ice cream";
  if (date && !m.userData.cone) {
    m.userData.cone = iceCone(p.id);
    m.add(m.userData.cone);
  }
  if (m.userData.cone) m.userData.cone.visible = date;
  if (date) {
    const bite = 0.5 + 0.5 * Math.sin(time * 2.2 + p.id * 2);
    m.userData.cone.position.set(
      0.21 - 0.13 * bite,
      0.84 + 0.21 * bite,
      0.36 - 0.13 * bite,
    );
    b.rotation.x = -1.1 - bite * 0.43;
    elbows[1].rotation.x = -0.62 - bite * 0.58;
  } else if (seated && p.activity?.startsWith("Eating ")) {
    food.visible = true;
    const bite = 0.5 + 0.5 * Math.sin(time * 2.5 + p.id);
    food.position.set(0.14, 0.92 + bite * 0.31, 0.38 - 0.15 * bite);
    b.rotation.x = -1.08 - bite * 0.45;
    elbows[1].rotation.x = -0.65 - bite * 0.65;
  } else if (food.visible)
    food.position.set(
      0,
      0.88 + 0.16 * Math.cos(time * 4),
      0.2 +
        (Math.hypot(p.x - partner.x, p.z - partner.z) - 0.4) *
          (0.5 + 0.5 * Math.sin(time * 2)),
    );
  umbrella.visible = Boolean(moving && p.raining);
  // A resident only carries the prop needed for the current activity.
  const props = (m.userData.tools ??= {});
  const kind = moving
    ? p.carryBag
      ? "bag"
      : null
    : p.activity?.startsWith("Reading") || p.activity === "In class"
      ? "book"
      : p.activity === "Filling a water bottle"
        ? "bottle"
        : p.activity === "Leaving flowers"
          ? "flowers"
          : [
                "Working",
                "Checking savings",
                "Checking solar output",
                "Checking generator output",
              ].includes(p.activity)
            ? "tablet"
            : p.activity.startsWith("Watering")
              ? "can"
              : p.activity.includes("fence")
                ? "brush"
                : p.activity === "Sweeping the steps"
                  ? "broom"
                  : p.activity === "Polishing the car"
                    ? "cloth"
                    : p.activity.includes("tea")
                      ? "cup"
                      : p.activity === "Shopping"
                        ? "bag"
                        : null;
  for (const [name, prop] of Object.entries(props))
    prop.visible = name === kind;
  if (props.bag) props.bag.userData.card.visible = false;
  if (kind) {
    if (!props[kind]) {
      const tool = (props[kind] = sub(m, 0, 0, 0));
      if (kind === "tablet") {
        tool.position.set(0.07, 0.74, 0.34);
        tool.rotation.x = -0.4;
        a.rotation.x = -1.2 + 0.27 * beat;
      }
      if (kind === "flowers" || kind === "bottle") {
        b.rotation.x = -1.1 + 0.2 * beat;
        tool.position.y = 0.6 + 0.09 * beat;
      }
      if (kind === "book") {
        for (const sign of [-1, 1]) {
          add(tool, 0x29716c, sign * 0.13, 0, 0, 0.26, 0.035, 0.33).rotation.z =
            sign * 0.24;
          add(tool, TRIM, sign * 0.13, 0.024, 0, 0.24, 0.025, 0.29).rotation.z =
            sign * 0.24;
        }
      } else if (kind === "can") {
        add(tool, 0x399eac, 0, 0, 0, 0.33, 0.27, 0.3, pole);
        add(tool, 0x399eac, 0, 0.02, 0.22, 0.08, 0.09, 0.32).rotation.x = -0.4;
        for (let i = 0; i < 3; i++)
          add(
            tool,
            0x86e3ff,
            i * 0.045 - 0.04,
            -0.19,
            0.43,
            0.026,
            0.28,
            0.026,
          ).rotation.x = -0.28;
      } else if (kind === "brush" || kind === "broom") {
        add(tool, WOOD, 0, 0, 0, 0.05, kind === "brush" ? 0.4 : 1, 0.05);
        add(
          tool,
          kind === "brush" ? TRIM : 0xe2b458,
          0,
          kind === "brush" ? 0.25 : -0.48,
          0,
          0.26,
          0.17,
          0.09,
        );
      } else if (kind === "tablet") {
        add(tool, DARK, 0, 0, 0, 0.32, 0.4, 0.04);
        add(tool, 0x90ddff, 0, 0, -0.024, 0.28, 0.35, 0.01);
      } else if (kind === "bottle") {
        add(tool, 0x51bced, 0, 0, 0, 0.15, 0.34, 0.15, pole);
        add(tool, TRIM, 0, 0.2, 0, 0.09, 0.06, 0.09, pole);
      } else if (kind === "flowers") {
        for (const x of [-0.1, 0, 0.1]) {
          add(tool, 0x4f9643, x, 0, 0, 0.03, 0.32, 0.03);
          add(
            tool,
            x ? 0xff5484 : 0xffbd36,
            x,
            0.16,
            0,
            0.16,
            0.16,
            0.16,
            ball,
          );
        }
      } else if (kind === "cup")
        add(tool, TRIM, 0, 0, 0, 0.18, 0.2, 0.18, pole);
      else if (kind === "bag") {
        add(tool, 0xc98542, 0, 0, 0, 0.34, 0.35, 0.22);
        add(tool, 0xffe7b4, 0, 0.14, 0, 0.36, 0.08, 0.23);
        add(tool, 0x69a842, -0.065, 0.215, 0, 0.17, 0.2, 0.15, ball);
        add(tool, 0xf89438, 0.09, 0.19, 0, 0.14, 0.15, 0.16, ball);
        for (const i of [-1, 1])
          add(tool, 0x774523, i * 0.12, 0.23, 0, 0.025, 0.14, 0.03);
        add(tool, 0x774523, 0, 0.3, 0, 0.26, 0.03, 0.03);
        const card = (tool.userData.card = sub(m, 0, 0, 0));
        add(card, 0x0a779b, 0, 0, 0, 0.21, 0.14, 0.035);
        add(card, 0xffe5a7, 0, 0.025, 0.022, 0.16, 0.034, 0.01);
      } else add(tool, 0x7dd4ff, 0, 0, 0, 0.34, 0.29, 0.04);
    }
    const tool = props[kind];
    tool.visible = true;
    tool.position.set(0.23, 0.62, 0.36);
    b.rotation.x = -1.35;
    if (kind === "tablet") {
      tool.position.set(0.07, 0.74, 0.34);
      tool.rotation.x = -0.4;
      a.rotation.x = -1.2 + 0.27 * beat;
    }
    if (kind === "flowers" || kind === "bottle") {
      b.rotation.x = -1.1 + 0.2 * beat;
      tool.position.y = 0.6 + 0.09 * beat;
    }
    if (kind === "book") {
      tool.position.set(0, 0.72, 0.34);
      tool.rotation.x = 0.65;
      a.rotation.x = b.rotation.x = -1.42;
    }
    if (kind === "can") {
      tool.rotation.x = 0.42 + 0.16 * beat;
      m.rotation.x = 0.16;
    }
    if (kind === "broom") {
      tool.position.set(0.21 + 0.24 * beat, 0.57, 0.35);
      tool.rotation.z = beat * 0.32;
    }
    if (kind === "brush" || kind === "cloth") {
      tool.position.y = 0.61 + beat * 0.2;
      b.rotation.x += beat * 0.45;
    }
    if (kind === "cup") {
      tool.position.set(0.12, 0.84 + 0.14 * beat, 0.24);
      b.rotation.x = -1.85 - 0.45 * beat;
    }
    if (kind === "bag") {
      const t = moving ? 1 : (p.checkout ?? 1);
      const pay = Math.sin(Math.min(1, t / 0.49) * Math.PI);
      const pickup = Math.max(0, Math.min(1, (t - 0.44) / 0.56));
      const card = tool.userData.card;
      card.visible = t < 0.49;
      card.position.set(-0.23, 0.71 + 0.24 * pay, 0.22 + 0.31 * pay);
      if (!moving) {
        a.rotation.x = -0.52 - pay * 1.25;
        m.rotation.x = 0.13 * pay;
      }
      b.rotation.x = -0.26 - 1.38 * (1 - pickup);
      tool.visible = t >= 0.4;
      tool.position.set(
        0.27,
        0.37 + 0.32 * (1 - pickup) + 0.24 * Math.sin(pickup * Math.PI),
        0.14 + 0.47 * (1 - pickup) + 0.09 * (moving ? stride : 0),
      );
      tool.rotation.x = moving ? 0.14 * stride : 0;
    }
  }
  if (!moving && p.activity === "Stretching by the fountain") {
    a.rotation.z = -2.1 - 0.65 * beat;
    b.rotation.z = -a.rotation.z;
  }
  if (!moving && p.activity === "Watching birds") {
    m.rotation.x = -0.16;
    b.rotation.x = -2.38;
  }
  if (!moving && p.activity === "Cooling off in the shade") {
    a.rotation.x = b.rotation.x = -0.8;
    m.rotation.z = 0.08 * beat;
  }
  let paper = m.userData.wrapper;
  if (paper) paper.visible = false;
  if (!moving && p.throwTime) {
    const t = p.throwTime,
      f = Math.max(0, (t - 0.44) / 0.56);
    if (!paper)
      paper = m.userData.wrapper = add(m, 0xffdf87, 0, 0, 0, 0.17, 0.13, 0.15);
    paper.visible = true;
    b.rotation.x = -0.35 - 1.6 * Math.sin(Math.PI * t);
    paper.rotation.x = t * 9;
    paper.position.set(
      b.position.x * (1 - f),
      0.86 +
        0.52 * Math.sin(Math.PI * t) +
        0.32 * f +
        0.36 * Math.sin(Math.PI * f),
      0.19 + 0.26 * Math.sin(Math.PI * t) + 0.6 * f,
    );
  }
  if (!moving && partner && p.activity.startsWith("Welcoming")) {
    b.rotation.z = 2.1 + 0.4 * beat;
  }
}

export function transitVehicle(mode, color) {
  const g = new THREE.Group(),
    bus = mode === "Bus",
    length = bus ? 3.45 : 4.15;
  g.add(vehicleTrim(mode));
  add(g, DARK, 0, 0.21, 0, 0.98, 0.26, length);
  add(g, color, 0, 0.66, 0, 1.05, 0.91, length);
  add(g, 0x20394c, 0, 0.84, 0, 1.08, 0.49, length + 0.02);
  add(g, TRIM, 0, 1.16, 0, 1.09, 0.19, length);
  add(g, 0x9aaeb4, 0, 1.29, -0.3, 0.8, 0.15, 1.14);
  for (const side of [-1, 1]) {
    for (let i = -2; i <= 2; i++)
      add(
        g,
        0x527787,
        0.54 * side,
        0.85,
        i * 0.18 * length,
        0.034,
        0.37,
        length * 0.15,
      );
    for (const z of [-0.32, 0.32]) {
      const wheel = add(
        g,
        0x192633,
        side * 0.49,
        0.21,
        z * length,
        0.41,
        0.12,
        0.41,
        pole,
      );
      wheel.rotation.z = Math.PI / 2;
      add(g, TRIM, side * 0.556, 0.21, z * length, 0.17, 0.17, 0.17, ball);
    }
    add(g, TRIM, side * 0.32, 0.452, length / 2, 0.19, 0.11, 0.08, box, true);
    add(g, 0xde4838, side * 0.32, 0.46, -length / 2, 0.18, 0.15, 0.06);
  }
  add(g, 0xffcf56, 0, 1.01, length / 2 + 0.03, 0.67, 0.07, 0.04, box, true);
  add(g, DARK, 0.55, 0.65, 0.29 * length, 0.045, 0.87, 0.39);
  return batch(g);
}
export function viaduct(a, b, objects) {
  const root = new THREE.Group(),
    length = Math.hypot(a.x - b.x, a.z - b.z);
  root.position.set(a.x, 4.44, a.z);
  root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  add(root, 0x647685, 0, 0, length / 2, 1.8, 0.29, length);
  for (const side of [-1, 1]) {
    add(root, 0xe4e4d8, side * 0.38, 0.19, length / 2, 0.085, 0.095, length);
    add(root, 0xb8c9d5, side * 0.87, 0.14, length / 2, 0.11, 0.32, length);
  }
  for (let z = 0.25; z < length; z += 0.63)
    add(root, 0x504a48, 0, 0.156, z, 1.19, 0.07, 0.18);
  for (let z = 4; z < length - 2; z += 6) {
    const x = a.x + ((b.x - a.x) * z) / length,
      w = a.z + ((b.z - a.z) * z) / length;
    if (
      objects.some(
        (o) =>
          o.len &&
          Math.abs((x - o.x) * Math.sin(o.a) + (w - o.z) * Math.cos(o.a)) <
            box2(o).d / 2 + 0.35 &&
          Math.abs((x - o.x) * Math.cos(o.a) - (w - o.z) * Math.sin(o.a)) <
            o.len / 2 + 0.5,
      )
    )
      continue;
    const h = 4.6 - height(x, w);
    add(root, 0xa2acac, 0, -h / 2, z, 0.64, h, 0.72);
    add(root, 0x83929a, 0, -0.39, z, 1.56, 0.46, 0.9);
  }
  return batch(root);
}

// Attach animated parts after static batching so their transforms stay independent.
const stageLights = new THREE.MeshBasicMaterial({
  vertexColors: true,
  toneMapped: false,
});
export function castShow(root, o) {
  const stageMesh = root.children[0].children[0],
    idle = stageMesh.material;
  const group = new THREE.Group();
  root.children[0].add(group);
  const film = o.type === "cinema",
    comic = o.type === "comedy",
    market = o.type === "nightmarket";
  if (film) {
    group.add(
      miniature("screen-ship", (p) => {
        p("oval", 0xfff3cd, 0, 0, 0, 0.8, 0.16, 0.07);
        p("oval", 0xff6874, 0, 0.085, 0, 0.44, 0.21, 0.07);
        p("oval", 0xffd847, -0.44, 0, 0, 0.21, 0.07, 0.05);
      }),
    );
  } else {
    group.add(person(comic ? 5 : 7, 30));
    if (!comic) group.add(person(12, 36));
  }
  root.userData.animateShow = (live, time) => {
    stageMesh.material = live ? stageLights : idle;
    group.visible = !!live;
    if (!live) return;
    if (film) {
      group.position.set(
        1.76 * Math.sin(time),
        2.51 + 0.22 * Math.cos(time * 3),
        -1.51,
      );
      return;
    }
    group.children.forEach((actor, i) => {
      const sign = i ? 1 : -1;
      if (market)
        actor.position.set(
          sign * 1.43 + 0.16 * Math.sin(time + i),
          0.11,
          -1.02,
        );
      else
        actor.position.set(
          comic ? 0 : sign * 0.72,
          0.43,
          comic ? -0.95 : -0.78,
        );
      const p = {
        id: i + 1,
        x: actor.position.x,
        z: actor.position.z,
        activity: market || comic || Math.cos(time) > 0.1 ? "Talking" : "Party",
      };
      gesture(
        actor,
        p,
        { id: 3, x: market ? sign * 1.43 : 0, z: comic ? 2 : 0.6 },
        time,
        false,
      );
    });
  };
  group.visible = false;
}

const scoops = [0xffc04e, 0x8fdbb1, 0xff82b2, 0x935038];
function iceCone(id) {
  const flavor = id % 4;
  return miniature("ice-scoop-" + flavor, (p) => {
    p("taper", 0xeaa552, 0, 0, 0, 0.14, 0.19, 0.14, Math.PI);
    p("oval", scoops[flavor], 0, 0.12, 0, 0.18, 0.16, 0.18);
    p("oval", 0xfff1cf, 0, 0.2, 0, 0.135, 0.116, 0.135);
    p("stone", 0xe54648, 0.016, 0.262, 0, 0.06, 0.06, 0.06);
  });
}
const vendorPaint = new THREE.MeshBasicMaterial({
  vertexColors: true,
  color: 0xded9d7,
  toneMapped: false,
});
export function iceVendor(van) {
  const mint = 0x35cdbe,
    pink = 0xed568a,
    white = 0xfff5dc,
    ink = 0x253448;
  const mesh = miniature(van ? "gelato-van" : "gelato-cart", (p) => {
    const box = (...a) => p("block", ...a);
    const wheel = (x, z, r) => {
      p("tube", ink, x, r, z, r * 2, 0.105, r * 2, 0, 0, Math.PI / 2);
      p("tube", white, x, r, z, r, 0.12, r, 0, 0, Math.PI / 2);
    };
    if (van) {
      box(mint, 0, 0.56, 0, 1.12, 0.63, 2.62);
      box(white, 0, 1.18, -0.41, 1.12, 1.06, 1.8);
      box(ink, 0, 1, 0.88, 1.02, 0.59, 0.73);
      box(white, 0, 1.33, 0.88, 1.12, 0.1, 0.91);
      box(pink, 0, 1.75, -0.41, 1.18, 0.12, 1.92);
      for (const side of [-1, 1]) {
        for (const z of [-0.87, 0.87]) wheel(side * 0.56, z, 0.245);
        box(white, side * 0.38, 0.54, 1.32, 0.23, 0.14, 0.06);
        box(0xb4373a, side * 0.4, 0.48, -1.32, 0.18, 0.18, 0.06);
        box(ink, side * 0.565, 1.21, -0.4, 0.05, 0.56, 1.41);
        box(pink, side * 0.6, 0.93, -0.4, 0.18, 0.07, 1.53);
        for (let i = -3; i <= 3; i++) {
          box(
            i % 2 ? mint : white,
            side * 0.59,
            1.54,
            -0.4 + i * 0.215,
            0.16,
            0.17,
            0.215,
          );
          if (i % 2)
            p(
              "stone",
              scoops[(i + 3) / 2],
              side * 0.59,
              1.03,
              -0.4 + i * 0.19,
              0.14,
              0.14,
              0.14,
            );
        }
      }
      p("taper", 0xffb343, 0, 2, -0.42, 0.42, 0.52, 0.42, Math.PI);
      p("oval", pink, 0, 2.28, -0.42, 0.54, 0.47, 0.54);
      p("oval", white, 0, 2.52, -0.42, 0.4, 0.36, 0.4);
    } else {
      box(mint, 0, 0.52, 0, 1.35, 0.63, 0.55);
      box(white, 0, 0.86, 0, 1.46, 0.095, 0.63);
      box(pink, 0, 0.54, 0.286, 1.12, 0.25, 0.035);
      for (const side of [-1, 1]) {
        wheel(0.67 * side, 0, 0.205);
        box(white, 0.59 * side, 1.26, -0.15, 0.042, 0.95, 0.042);
      }
      for (let i = 0; i < 4; i++)
        p("oval", scoops[i], (i - 1.5) * 0.265, 0.92, 0, 0.234, 0.24, 0.234);
      for (let i = -4; i <= 4; i++) {
        const color = i % 2 ? pink : white;
        box(color, i * 0.174, 1.79, 0, 0.175, 0.089, 0.81, 0.13);
        box(color, i * 0.174, 1.65, 0.39, 0.175, 0.194, 0.067);
      }
    }
  });
  mesh.material = vendorPaint;
  if (van) return mesh;
  const group = new THREE.Group();
  group.add(mesh);
  const bulb = add(
    group,
    0xffe19a,
    0,
    1.66,
    0.11,
    1.16,
    0.055,
    0.08,
    box,
    true,
  );
  bulb.castShadow = false;
  return group;
}

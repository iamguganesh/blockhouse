import * as T from "three";
import { miniature } from "./miniatures.js";
import { height } from "./config.js";

// Grass-covered reinforced concrete, a recessed blast door, two air intakes
// and a second hatch. The public footprint remains the existing 6 x 5 lot.
export function bunkerModel() {
  return miniature("earth-shelter", p => {
    const stone = 0x96988f, steel = 0x3d5051, seam = 0x253237;
    const box = (...args) => p("block", ...args);
    box(0x807968, 0, -0.54, 0, 6, 1.12, 5);
    box(0xbdb7a9, 0, 0.06, 1.5, 2.8, 0.08, 2);
    box(stone, 0, 0.8, -0.36, 4.7, 1.55, 3.4);
    box(0x82935e, 0, 1.59, -0.36, 4.78, 0.19, 3.46);
    for (const sign of [-1, 1]) {
      // Sloping earth berms and the concrete entrance cheeks.
      p("wedge", 0x708556, sign * 2.98, 0.04, -0.36,
        0.68, 1.64, 3.46, 0, sign > 0 ? Math.PI : 0);
      box(0xb6b7ac, sign * 1.12, 0.79, 1.63, 0.24, 1.53, 1.14);
      box(steel, sign * 0.43, 0.72, 1.42, 0.83, 1.24, 0.15);
      for (let i = 0; i < 3; i++)
        box(seam, sign * 0.76, 0.3 + 0.39 * i, 1.53, 0.18, 0.09, 0.09);
      p("ring", 0xb7b8a5, sign * 0.24, 0.72, 1.55, 0.28, 0.28, 0.23);
      box(0xddd3a6, sign * 1.12, 1.12, 2.21, 0.14, 0.1, 0.05);
      const x = sign * 1.65;
      p("tube", stone, x, 1.97, -1.1, 0.53, 0.62, 0.53);
      for (const y of [2.19, 2.29, 2.39])
        p("tube", steel, x, y, -1.1, 0.62, 0.06, 0.62);
      for (let j = 0; j < 3; j++)
        p("stone", j % 2 ? 0x485e3f : 0x566e40, sign * (1.55 + j * 0.46),
          0.27, 1.68 + j * 0.12, 0.72, 0.58, 0.68);
    }
    box(stone, 0, 1.55, 1.62, 2.72, 0.26, 1.28);
    box(seam, 0, 0.72, 1.36, 1.93, 1.37, 0.1);
    box(0xf2ba5a, 0, 0.12, 2.17, 1.96, 0.03, 0.09);
    box(steel, 0, 1.74, -0.54, 1.07, 0.13, 1.05);
    for (let j = 0; j < 4; j++)
      box(0x828e88, 0, 1.83, -0.84 + j * 0.2, 0.84, 0.05, 0.08);
    box(0x19564c, 0, 1.56, 2.28, 1, 0.42, 0.05);
    for (const [w, h] of [[0.29, 0.085], [0.085, 0.29]])
      box(0xf3efdb, 0, 1.56, 2.32, w, h, 0.035);
  });
}

// A short dust front at the initial tremor. Time follows the game clock,
// so pausing or restoring a save cannot restart a quake.
export function quakeDust(scene) {
  const dust = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1),
    new T.MeshLambertMaterial({ color: 0xb2a18a, transparent: true, depthWrite: false }), 48);
  dust.visible = false;
  dust.frustumCulled = false;
  const particle = new T.Object3D();
  scene.add(dust);
  return (event, clock, reduced) => {
    const age = clock - (event?.opens ?? 0);
    dust.visible = !!event?.epicenter && !reduced && age >= 0 && age < 0.8;
    if (!dust.visible) return;
    dust.material.opacity = Math.min(0.36, (0.8 - age) * 0.8);
    for (let i = 0; i < dust.count; i++) {
      const angle = i * 2.39996;
      const t = Math.max(0, age - (i % 7) * 0.045);
      const r = 2 + (i % 9) * 0.44 + t * 3;
      const x = event.epicenter.x + Math.sin(angle) * r + t * 1.4;
      const z = event.epicenter.z + Math.cos(angle) * r;
      particle.position.set(x, height(x,z) + 0.3 + t * (1.4 + i % 4), z);
      particle.scale.set(1.4, 0.88, 1).multiplyScalar(Math.min(t * 7, 0.6 + t));
      particle.updateMatrix();
      dust.setMatrixAt(i, particle.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
  };
}

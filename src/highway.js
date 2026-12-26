import * as THREE from "three";
import { height } from "./config.js";

// Four streams of through traffic in six draw calls.
export function highwayTraffic(scene) {
  const count = 72;
  const box = new THREE.BoxGeometry();
  const parts = [
    0xffffff, 0x25465b, 0xffedac, 0xd53924, 0x202935, 0xffffff,
  ].map((color) => {
    const m = new THREE.InstancedMesh(
      box,
      new THREE.MeshLambertMaterial({ color }),
      count,
    );
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
    return m;
  });
  const palette = [
    0xe8debd, 0x4276a4, 0xfccc63, 0xc54837, 0xf5f6f7, 0x4e867f, 0x49516b,
  ];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const paint = new THREE.Color(palette[(i * 3) % 7]);
    parts[0].setColorAt(i, paint);
    parts[5].setColorAt(
      i,
      i % 4 >= 2 && i % 5 === 0 ? new THREE.Color(0xc5d0d5) : paint,
    );
  }
  parts[2].material.emissive.setHex(0xffda78);
  parts[3].material.emissive.setHex(0x9b1911);
  let elapsed = 0;
  return (r, dt) => {
    for (const m of parts) m.visible = !!r;
    if (!r) return;
    elapsed += dt;
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1,
        outer = i % 4 >= 2,
        truck = outer && i % 5 === 0;
      const along =
        side *
        (((Math.floor(i / 4) * (r.len / 18) +
          (i % 4) * 3.1 +
          Math.sin(i * 17) * 1.7 +
          elapsed * (outer ? 7 : 10)) %
          r.len) -
          r.len / 2);
      const lateral = side * (outer ? 1.94 : 0.73),
        c = Math.cos(r.a),
        n = Math.sin(r.a),
        x = r.x + c * along + n * lateral,
        z = r.z - n * along + c * lateral,
        y = height(x, z) + 0.24;
      const put = (j, dx, dy, w, h, d) => {
        dummy.rotation.y = r.a;
        dummy.position.set(x + side * dx * c, y + dy, z - side * dx * n);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        parts[j].setMatrixAt(i, dummy.matrix);
      };
      put(4, 0, 0.12, truck ? 2.48 : 1.45, 0.18, 0.86);
      put(3, truck ? -1.44 : -0.87, 0.38, 0.04, 0.12, 0.68);
      put(5, -0.1, truck ? 1.33 : 0.85, truck ? 2.17 : 0.85, 0.06, 0.77);
      put(0, 0, 0.33, truck ? 2.85 : 1.72, 0.47, 0.83);
      put(
        1,
        -0.1,
        truck ? 0.85 : 0.67,
        truck ? 2.15 : 0.94,
        truck ? 0.93 : 0.34,
        0.74,
      );
      put(2, truck ? 1.44 : 0.87, 0.39, 0.035, 0.1, 0.61);
    }
    for (const m of parts) m.instanceMatrix.needsUpdate = true;
  };
}

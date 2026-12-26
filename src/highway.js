import * as THREE from "three";
import { layout, spawn, step, phase } from "./junctions.js";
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
  let cars = [],
    key = "",
    net;
  const signals = new THREE.Group();
  scene.add(signals);
  const lamps = [];
  const colors = { green: 0x43ff91, amber: 0xffbb26, red: 0xff3828 };
  const materials = new Map();
  function block(x, y, z, w, h, d, a, color, lit = false) {
    if (!materials.has(color))
      materials.set(
        color,
        lit
          ? new THREE.MeshBasicMaterial({ color })
          : new THREE.MeshLambertMaterial({ color }),
      );
    const m = new THREE.Mesh(box, materials.get(color));
    m.position.set(x, height(x, z) + y, z);
    m.scale.set(w, h, d);
    m.rotation.y = -a;
    signals.add(m);
    return m;
  }
  function rebuild(objects) {
    const id = objects
      .filter((o) => ["road", "bridge", "circle"].includes(o.type))
      .map((o) => [o.id, o.x, o.z, o.a, o.len, o.cond === 0])
      .join("|");
    if (id === key && net && net.h === objects.find((o) => o.highway))
      return net;
    key = id;
    const old = net;
    net = layout(objects);
    net.time = old?.time || 0;
    if (net.h) {
      const next = spawn(net.h);
      if (old?.h === net.h)
        for (const c of cars) {
          if (!c.route) next[c.id] = c;
          else {
            const entry = net.entries.find((e) => e.x === c.entry.x);
            const route = entry?.routes.find(
              (r) =>
                r.exit === c.route.exit && Math.abs(r.len - c.route.len) < 0.01,
            );
            if (route) next[c.id] = { ...c, route, entry };
          }
        }
      cars = next;
    }
    for (const mesh of signals.children) mesh.dispose();
    signals.clear();
    lamps.length = 0;
    for (const j of net.lights) {
      if (!j.highway) {
        for (let k = -4; k <= 4; k++) {
          const half = Math.sqrt(1.68 ** 2 - (k * 0.36) ** 2);
          block(j.x, 0.195, j.z + k * 0.36, half * 2, 0.04, 0.38, 0, 0x485057);
        }
      }
      for (const { a, main } of j.arms) {
        const wide = j.highway && main;
        const setback = j.highway ? 3.85 : 2.38;
        const part = (along, side, y, w, h, d, color, lit) =>
          block(
            j.x + along * Math.cos(a) - side * Math.sin(a),
            y,
            j.z + along * Math.sin(a) + side * Math.cos(a),
            w,
            h,
            d,
            a,
            color,
            lit,
          );
        if (j.highway && !wide) {
          // Flare the mouth of the street and mark its inbound and outbound lanes.
          for (let i = 0; i < 7; i++)
            part(
              2.66 + i * 0.13,
              0,
              0.267 - i * 0.014,
              0.16,
              0.036,
              2.24 + 1.36 * (1 - i / 6) ** 2,
              0x404a54,
            );
          for (const sign of [-1, 1]) {
            const t = 5.35;
            part(t, sign * 0.54, 0.17, 0.88, 0.02, 0.085, 0xf6f3db);
            for (const d of [-1, 1]) {
              const wing = part(
                t + sign * 0.29,
                sign * 0.54 + d * 0.11,
                0.17,
                0.36,
                0.02,
                0.085,
                0xf6f3db,
              );
              wing.rotation.y += d * sign * 0.7;
            }
          }
        }
        const curb = wide ? -2.86 : -1.39;
        part(setback, curb, 1.23, 0.105, 2.2, 0.105, 0x29323a);
        part(setback, curb, 2.22, 0.36, 1.05, 0.39, 0x15212c);
        Object.keys(colors).forEach((name, i) => {
          const bulb = part(
            setback,
            curb,
            1.91 + i * 0.31,
            0.45,
            0.245,
            0.46,
            colors[name],
            true,
          );
          bulb.userData = { name, main };
        });
        part(
          setback,
          wide ? -1.35 : -0.56,
          wide ? 0.31 : 0.215,
          0.13,
          0.025,
          wide ? 2.26 : 0.98,
          0xfff6d8,
        );
        if (!wide)
          for (let k = -3; k <= 3; k++)
            part(setback - 0.57, k * 0.28, 0.21, 0.52, 0.024, 0.14, 0xf9f6e7);
      }
    }
    // Batch identical street furniture across the entire town. Lamps share a phase.
    const batches = new Map();
    for (const part of signals.children) {
      const id = part.material.id + "/" + part.userData.main;
      if (!batches.has(id)) batches.set(id, []);
      batches.get(id).push(part);
    }
    signals.clear();
    for (const group of batches.values()) {
      const first = group[0],
        mesh = new THREE.InstancedMesh(box, first.material, group.length);
      group.forEach((part, i) => {
        part.updateMatrix();
        mesh.setMatrixAt(i, part.matrix);
      });
      if (first.userData.name) lamps.push({ ...first.userData, mesh });
      signals.add(mesh);
    }
    return net;
  }
  const update = (state, dt) => {
    const r = net.h;
    for (const m of parts) m.visible = !!r;
    if (!r) return;
    const others = [
      ...Object.values(state.vehicles || {}).filter((c) =>
        ["Arriving", "Leaving"].includes(c.status),
      ),
      ...(state.trips || []),
    ];
    step(net, cars, dt, others);
    for (const { main, name, mesh } of lamps)
      mesh.visible = phase(net.time, main) === name;
    for (let i = 0; i < count; i++) {
      const car = cars[i],
        { x, z, angle, truck } = car;
      const y =
        height(x, z) +
        (Math.abs(z - r.z) < 2.8 ? 0.25 : 0.15) +
        (car.lift || 0);
      const c = Math.sin(angle),
        n = -Math.cos(angle);
      const put = (j, dx, dy, w, h, d) => {
        dummy.rotation.y = angle - Math.PI / 2;
        dummy.position.set(x + dx * c, y + dy, z - dx * n);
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
  update.net = () => net;
  update.rebuild = rebuild;
  return update;
}

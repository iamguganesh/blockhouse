import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";
import { layout, spawn, step, phase } from "./junctions.js";
import { height } from "./config.js";

import { motorwayTrim } from "./details.js";
// Four streams of through traffic with fixed draw cost.
export function highwayTraffic(scene) {
  const count = 144;
  const trim = [false, true].map((truck) => {
    const body = motorwayTrim(truck);
    const mesh = new THREE.InstancedMesh(body.geometry, body.material, count);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = truck;
    scene.add(mesh);
    return mesh;
  });
  const wheel = new THREE.CylinderGeometry(0.5, 0.5, 1, 10).rotateX(
    Math.PI / 2,
  );
  const box = new THREE.BoxGeometry();
  const shell = new RoundedBoxGeometry(1, 1, 1, 1, 0.11);
  const parts = [
    0xffffff, 0x25465b, 0xffedac, 0xd53924, 0x202935, 0xffffff, 0x162434,
    0x162434, 0x9db2bc,
  ].map((color, index) => {
    const m = new THREE.InstancedMesh(
      index < 2 ? shell : index === 6 || index === 7 ? wheel : box,
      new THREE.MeshLambertMaterial({ color }),
      count,
    );
    m.castShadow = index < 2;
    m.receiveShadow = true;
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
  const shadows = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0x091320,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
    count,
  );
  shadows.frustumCulled = false;
  scene.add(shadows);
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
      .map((o) => [
        o.id,
        o.x,
        o.z,
        o.a,
        o.len,
        o.cond === 0,
        o.signal,
        o.wide,
        o.toll?.offset,
      ])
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
    for (const entry of net.entries) {
      for (const sign of [-1, 1]) {
        const x = entry.x - sign * 8.2,
          z = net.h.z;
        block(x, 1.08, z, 0.09, 2.16, 0.09, 0, 0x425761);
        block(x, 2.13, z, 1.55, 0.8, 0.12, 0, 0x136b5e);
        block(x, 2.13, z, 0.94, 0.09, 0.145, 0, 0xf5ffe7);
        for (const k of [-1, 1])
          block(
            x + sign * 0.32,
            2.13 + k * 0.12,
            z,
            0.37,
            0.09,
            0.15,
            0,
            0xf5ffe7,
          ).rotation.z = -k * sign * 0.7;
      }
    }
    for (const path of net.ramps) {
      for (let k = 1; k < path.length; k++) {
        const p = path[k - 1],
          q = path[k];
        const x = (p.x + q.x) / 2,
          z = (p.z + q.z) / 2;
        const a = Math.atan2(q.z - p.z, q.x - p.x);
        const y0 = height(p.x, p.z) + p.lift,
          y1 = height(q.x, q.z) + q.lift;
        const len = Math.hypot(p.x - q.x, p.z - q.z);
        const pitch = Math.atan2(y1 - y0, len);
        const deck = (offset, up, width, depth, color) => {
          const u = x - Math.sin(a) * offset,
            v = z + Math.cos(a) * offset;
          const y = (y0 + y1) / 2 - height(u, v) + up;
          block(
            u,
            y,
            v,
            Math.hypot(len, y1 - y0) + 0.11,
            depth,
            width,
            a,
            color,
          ).rotation.z = pitch;
        };
        const high = p.lift > 0.35;
        deck(0, 0.115, 1.23, 0.23, 0x414e5a);
        if (Math.abs(z - net.h.z) > 2.62 || high)
          for (const side of [-1, 1]) {
            deck(0.575 * side, 0.25, 0.058, 0.032, 0xffefbd);
            if (high) deck(0.63 * side, 0.36, 0.075, 0.21, 0xb8c4c6);
          }
        if (
          high &&
          k % 6 === 0 &&
          Math.abs(z - net.h.z) > 3.15 &&
          Math.abs(z - net.h.z) < 4.6
        ) {
          block(x, p.lift / 2, z, 0.4, p.lift, 0.46, a, 0x8a989d);
        }
      }
    }
    for (const j of net.lights) {
      if (!j.ped)
        for (let k = -4; k <= 4; k++) {
          const half = Math.sqrt(1.68 ** 2 - (k * 0.36) ** 2);
          block(j.x, 0.195, j.z + k * 0.36, half * 2, 0.04, 0.38, 0, 0x485057);
        }
      for (const { a, main, wide } of j.arms) {
        const setback = 2.38;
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
        const curb = wide ? -2.47 : -1.39;
        part(setback, curb, 1.23, 0.105, 2.2, 0.105, 0x29323a);
        part(setback, curb, 2.22, 0.36, 1.05, 0.39, 0x15212c);
        Object.keys(colors).forEach((name, i) => {
          const bulb = part(
            setback,
            curb,
            1.91 + i * 0.31,
            0.53,
            0.28,
            0.54,
            colors[name],
            true,
          );
          bulb.userData = { name, main, j };
        });
        part(
          setback,
          wide ? -1.09 : -0.56,
          0.215,
          0.13,
          0.025,
          wide ? 2.09 : 0.98,
          0xfff6d8,
        );
        for (let k = wide ? -7 : -3; k <= (wide ? 7 : 3); k++)
          part(
            j.ped ? 0.31 : setback - 0.57,
            k * 0.28,
            0.21,
            0.52,
            0.024,
            0.14,
            0xf9f6e7,
          );
      }
    }
    // Batch identical street furniture across the entire town. Keep each junction independent.
    const batches = new Map();
    for (const part of signals.children) {
      const id =
        part.material.id +
        "/" +
        part.userData.main +
        "/" +
        net.lights.indexOf(part.userData.j);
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
      mesh.castShadow = !first.userData.name;
      mesh.receiveShadow = true;
      signals.add(mesh);
    }
    return net;
  }
  const update = (state, dt, buses = []) => {
    const r = net.h;
    shadows.visible = !!r;
    for (const m of parts) m.visible = !!r;
    if (!r) return;
    const others = [
      ...Object.values(state.vehicles || {}).filter((c) =>
        ["Arriving", "Leaving"].includes(c.status),
      ),
      ...(state.trips || []),
      ...buses,
    ];
    step(net, cars, dt, others, state);
    for (const mesh of trim) mesh.count = 0;
    for (const { main, name, mesh, j } of lamps)
      mesh.visible = phase(j, main) === name;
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
        const pitch = car.slope || 0;
        dummy.rotation.set(0, angle - Math.PI / 2, pitch, "YXZ");
        const along = dx * Math.cos(pitch) - dy * Math.sin(pitch);
        dummy.position.set(
          x + along * c,
          y + dy * Math.cos(pitch) + dx * Math.sin(pitch),
          z - along * n,
        );
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        parts[j].setMatrixAt(i, dummy.matrix);
      };
      dummy.rotation.set(0, angle - Math.PI / 2, car.slope || 0, "YXZ");
      dummy.position.set(x + 0.09, y + 0.036, z - 0.07);
      dummy.scale.set(truck ? 3.05 : 1.92, 1, 1.06);
      dummy.updateMatrix();
      shadows.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      const mesh = trim[truck ? 1 : 0];
      mesh.setMatrixAt(mesh.count++, dummy.matrix);
      put(4, 0, 0.19, truck ? 2.51 : 1.54, 0.16, 0.74);
      put(6, truck ? 1 : 0.53, 0.15, 0.29, 0.29, 0.92);
      put(7, truck ? -1 : -0.53, 0.15, 0.29, 0.29, 0.92);
      put(8, truck ? 1.44 : 0.87, 0.24, 0.07, 0.09, 0.78);
      put(3, truck ? -1.44 : -0.87, 0.38, 0.04, 0.12, 0.68);
      put(
        5,
        truck ? 0.98 : -0.1,
        truck ? 1.12 : 0.85,
        truck ? 0.94 : 0.85,
        0.06,
        truck ? 0.89 : 0.77,
      );
      put(0, 0, 0.33, truck ? 2.85 : 1.72, 0.47, 0.83);
      put(
        1,
        truck ? 0.98 : -0.1,
        truck ? 0.82 : 0.67,
        truck ? 0.85 : 0.94,
        truck ? 0.54 : 0.34,
        truck ? 0.82 : 0.74,
      );
      put(2, truck ? 1.44 : 0.87, 0.39, 0.035, 0.1, 0.61);
    }
    for (const m of trim) m.instanceMatrix.needsUpdate = true;
    shadows.instanceMatrix.needsUpdate = true;
    for (const m of parts) m.instanceMatrix.needsUpdate = true;
  };
  update.cars = () => cars;
  update.net = () => net;
  update.rebuild = rebuild;
  return update;
}

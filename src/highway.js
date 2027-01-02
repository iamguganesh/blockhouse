import {trafficDemand,regionalFlow,fleetLimit} from "./rushHour.js";
import { rampGeometry } from "./rampMesh.js";
import { hospitality } from "./hospitality.js";
import { passenger, fleetStyles } from "./fleet.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";
import { layout, spawn, step, phase } from "./junctions.js";
import { height, surfaces } from "./config.js";
import { pavementMaterial, lampExposure } from "./roadmesh.js";

import { motorwayTrim } from "./details.js";
// Four streams of through traffic with fixed draw cost.
export function highwayTraffic(scene) {
  const count = fleetLimit;
  let spares=[],first=true;
  const trim = [
    motorwayTrim(true),
    ...fleetStyles.map((_, i) => passenger(i)),
  ].map((body) => {
    const mesh = new THREE.InstancedMesh(body.geometry, body.material, count);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = true;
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
  // One draw call for active indicators and brake lamps, even in daylight.
  const markers = new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial(),count*4);
  markers.frustumCulled=false;
  markers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const amber=new THREE.Color(0xffaf28), red=new THREE.Color(0xff2512);
  markers.setColorAt(0,red);
  scene.add(markers);
  const dummy = new THREE.Object3D();
  const paints = palette.map((hex) => new THREE.Color(hex));
  for (let i = 0; i < count; i++) {
    parts[0].setColorAt(i, paints[0]);
  }
  parts[5].material.color.setHex(0xc5d0d5);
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
  const lens = new THREE.SphereGeometry(0.5, 10, 6);
  const decks = new THREE.Mesh(new THREE.BufferGeometry(),
    new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  decks.name="Interchange decks";
  decks.receiveShadow=decks.castShadow=true;
  scene.add(decks);
  const signals = new THREE.Group();
  scene.add(signals);
  const intersections = new THREE.Mesh(
    new THREE.BufferGeometry(),
    pavementMaterial,
  );
  intersections.name = "Junction pavement";
  intersections.receiveShadow = true;
  scene.add(intersections);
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
  function rebuild(objects, fixtures = []) {
    const id = objects
      .filter((o) => hospitality(o) || ["road", "path", "bridge", "circle"].includes(o.type))
      .map((o) => [
        o.id,
        o.x,
        o.z,
        o.a,
        o.len,
        o.cond === 0,
        o.signal,
        o.controlled, o.wide,
        o.surface,
        o.toll?.offset,
      ])
      .join("|") + ";" + fixtures.map(l => [l.x,l.z,l.a]).join("|");
    if (id === key && net && net.h === objects.find((o) => o.highway)) {
      net.posts = objects.filter(o=>o.type==="trafficPost" || o.type==="trafficHQ");
      return net;
    }
    key = id;
    const old = net;
    net = layout(objects);
    net.time = old?.time || 0;
    if (net.h) {
      first=old?.h!==net.h || first;
      if(!first) cars=cars.filter(c=>{
        if(!c.route) return true;
        const entry=net.entries.find(e=>e.x===c.entry.x);
        const route=entry?.routes.find(r=>r.exit===c.route.exit && Math.abs(r.len-c.route.len)<.01);
        if(!route){spares.push(c.id);return false;}
        Object.assign(c,{route,entry});
        return true;
      });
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
    decks.geometry.dispose();
    decks.geometry=rampGeometry(net.ramps,net.h?.z);
    decks.visible=net.ramps.length>0;
    for (const path of net.ramps) {
      const near = path.every((point) => point.z > net.h.z);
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
        // Mark each slip lane in travel order, following the deck pitch.
        const index = path[0].z < path.at(-1).z
          ? k : path.length - k;
        if (index === (near ? 16 : 13)) {
          if (near) {
            // Place the sign beyond the outside edge of the curved lane.
            const side = Math.sign(Math.cos(a));
            const u = x - side * Math.sin(a) * 1.05;
            const v = z + side * Math.cos(a) * 1.05;
            block(u, 0.85, v, 0.075, 1.7, 0.075, 0, 0x425761);
            block(u, 1.68, v, 1.12, 0.59, 0.09, 0, 0x136b5e);
            block(u, 1.68, v, 0.72, 0.065, 0.12, 0, 0xf5ffe7);
            for (const k of [-1, 1])
              block(u + side * 0.23, 1.68 + k * 0.09, v,
                0.29, 0.065, 0.13, 0, 0xf5ffe7).rotation.z = -k * side * 0.7;
          }
          const mark = (along, side, length, yaw) => {
            const forward = along * Math.cos(pitch);
            const u = x + forward * Math.cos(a) - side * Math.sin(a);
            const v = z + forward * Math.sin(a) + side * Math.cos(a);
            const y = (y0 + y1) / 2 + along * Math.sin(pitch) - height(u, v);
            const paint = block(u, y + 0.257, v, length, 0.018, 0.095, a, 0xfff6d8);
            paint.rotation.z = pitch;
            paint.rotateY(yaw);
          };
          mark(0, 0, 0.93, 0);
          for (const side of [-1, 1]) mark(0.29, side * 0.13, 0.45, side * 0.66);
        }
        // Keep the street clear of bridge rails and supports.
        const high = p.lift > 0.35 && z - net.h.z < 3.7;
        if (
          high &&
          k % 6 === 0 &&
          z < net.h.z - 5 &&
          !net.ramps.some(
            (other) =>
              other !== path &&
              other.some(
                (point) => Math.hypot(point.x - x, point.z - z) < 1.15,
              ),
          )
        ) {
          const support = (y0 + y1) / 2 - height(x, z);
          block(x, support / 2, z, 0.4, support, 0.46, a, 0x8a989d);
        }
      }
    }
    const patches = [], tint = [], street = [], patterns = [];
    for (const j of net.lights) {
      const spec = surfaces[j.surface || "asphalt"];
      const rgb = new THREE.Color(spec.color);
      const lights = fixtures.filter(l => Math.hypot(l.x-j.x,l.z-j.z)<12)
        .map(l => [l.x+1.42*Math.sin(l.a), l.z+1.42*Math.cos(l.a)]);
      for (const { a, main, wide, ramp } of j.arms) {
        const crossWide = j.arms.some(
          (arm) => arm.wide && Math.abs(Math.sin(arm.a - a)) > 0.5,
        );
        const setback = !j.ped && crossWide ? 3.46 : 2.38;
        if (!j.ped) {
          // Only pave actual approaches so T junctions keep their far sidewalk.
          const reach = setback - 0.57;
          const edge = wide || (j.highway && main) ? 2.2 : 1.1;
          const point = (along, side) => {
            const x = j.x + along * Math.cos(a) - side * Math.sin(a);
            const z = j.z + along * Math.sin(a) + side * Math.cos(a);
            return [x, height(x, z) + 0.212, z];
          };
          for (let i = 0; i < 4; i++)
            for (let k = -2; k < 2; k++) {
              const x = (i * reach) / 4,
                z = (k * edge) / 2;
              const p = point(x, z),
                q = point(x + reach / 4, z),
                r = point(x, z + edge / 2),
                t = point(x + reach / 4, z + edge / 2);
              for (const vertex of [p,r,q,q,r,t]) {
                const [x,,z] = vertex;
                patches.push(...vertex);
                tint.push(rgb.r,rgb.g,rgb.b);
                street.push(x,z,lampExposure(x,z,lights),0.35);
                patterns.push(spec.pattern || 0);
              }
            }
        }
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
        if(ramp) continue;
        if (!j.unsignalled) {
          const curb = wide ? -2.47 : -1.39;
          part(setback, curb, 1.23, 0.145, 2.2, 0.145, 0x29323a);
          part(setback, curb, 0.42, 0.27, 0.44, 0.27, 0x29323a);
          part(setback, curb, 1.58, 0.17, 0.15, 0.17, 0xffba3a);
          part(setback, curb, 2.22, 0.36, 1.05, 0.39, 0x15212c);
          Object.keys(colors).forEach((name, i) => {
            const bulb = part(
              setback,
              curb,
              1.91 + i * 0.31,
              0.49,
              0.28,
              0.48,
              colors[name],
              true,
            );
            // A top lens shares the active bulb's instance batch, so the
            // current phase stays legible from a steep camera angle.
            const cap = part(
              setback,
              curb,
              2.79,
              0.36,
              0.135,
              0.36,
              colors[name],
              true,
            );
            cap.userData = bulb.userData = { name, main, j };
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
        }
        for (let k = wide ? -7 : -3; k <= (wide ? 7 : 3); k++)
          part(
            j.ped ? 0.31 : setback - 0.57,
            k * 0.28,
            0.25,
            0.52,
            0.024,
            0.14,
            0xf9f6e7,
          );
      }
    }
    intersections.geometry.dispose();
    intersections.geometry = new THREE.BufferGeometry();
    intersections.geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(patches, 3),
    );
    intersections.geometry.setAttribute("color",new THREE.Float32BufferAttribute(tint,3));
    intersections.geometry.setAttribute("street",new THREE.Float32BufferAttribute(street,4));
    intersections.geometry.setAttribute("pavingType",new THREE.Float32BufferAttribute(patterns,1));
    intersections.geometry.setAttribute("drain",new THREE.BufferAttribute(new Float32Array(street.length),4));
    intersections.geometry.computeVertexNormals();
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
        mesh = new THREE.InstancedMesh(
          first.userData.name ? lens : box,
          first.material,
          group.length,
        );
      group.forEach((part, i) => {
        part.updateMatrix();
        mesh.setMatrixAt(i, part.matrix);
      });
      if (first.userData.name) {
        mesh.name = "Signal " + first.userData.name;
        mesh.visible =
          phase(first.userData.j, first.userData.main) === first.userData.name;
        lamps.push({ ...first.userData, mesh });
      }
      mesh.castShadow = !first.userData.name;
      mesh.receiveShadow = true;
      signals.add(mesh);
    }
    return net;
  }
  // Keep offscreen vehicles in the simulation but skip their render work.
  const view = new THREE.Frustum(),
    projection = new THREE.Matrix4(),
    bounds = new THREE.Sphere(new THREE.Vector3(), 2.3);
  const update = (state, dt, buses = [], camera, overview=false) => {
    if (camera) {
      camera.updateMatrixWorld();
      view.setFromProjectionMatrix(
        projection.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      );
    }
    const r = net.h;
    shadows.visible = markers.visible = !!r && !overview;
    for (const m of [...parts, ...trim]) m.visible = !!r && !overview;
    if (!r) return;
    const demand=trafficDemand(state.clock,state.census?.population);
    if(first){
      cars=spawn(r,demand.target);
      spares=Array.from({length:count-cars.length},(_,i)=>count-1-i);
      first=false;
    }else if(dt>0) regionalFlow(r,cars,demand.target,spares);
    net.interval=demand.interval;
    const others = [
      ...Object.values(state.vehicles || {}).filter((c) =>
        ["Arriving", "Leaving"].includes(c.status),
      ),
      ...(net.shoppingCars || []),
      ...(state.trips || []),
      ...buses,
      ...(net.van ? [net.van] : []),
    ];
    step(net, cars, dt, others, state);
    if(overview) return;
    for (const mesh of trim) mesh.count = 0;
    for (const { main, name, mesh, j } of lamps)
      mesh.visible = phase(j, main) === name;
    let trucks = 0;
    shadows.count = markers.count = 0;
    for (const car of cars) {
      const i=car.id,
        { x, z, angle, truck } = car;
      const y =
        height(x, z) +
        (Math.abs(z - r.z) < 2.8 || car.onRamp ? 0.25 : 0.15) +
        (car.lift || 0);
      bounds.center.set(x, y + 0.5, z);
      if (camera && !view.intersectsSphere(bounds)) continue;
      const c = Math.sin(angle),
        n = -Math.cos(angle);
      const marker = (along, across, color) => {
        dummy.position.set(x+c*along-n*across, y+(truck?0.46:0.39), z-n*along-c*across);
        dummy.rotation.set(0,angle,0);
        dummy.scale.set(0.16,0.09,0.085);
        dummy.updateMatrix();
        markers.setColorAt(markers.count,color);
        markers.setMatrixAt(markers.count++,dummy.matrix);
      };
      if (!car.route) {
        const end=truck ? 1.46 : 0.89;
        if (car.braking) for(const side of [-1,1]) marker(-end,side*0.31,red);
        if (car.shift && car.shift.elapsed % 0.55 < 0.32) {
          const side=car.outer ? 0.4 : -0.4;
          marker(end,side,amber);
          marker(-end,side,amber);
        }
      }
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
        parts[j].setMatrixAt(trucks, dummy.matrix);
      };
      dummy.rotation.set(0, angle - Math.PI / 2, car.slope || 0, "YXZ");
      dummy.position.set(x + 0.09, y + 0.036, z - 0.07);
      dummy.scale.set(truck ? 3.05 : 1.92, 1, 1.06);
      dummy.updateMatrix();
      shadows.setMatrixAt(shadows.count++, dummy.matrix);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      if (!truck) {
        const mesh =
          trim[1 + ((i + Math.floor(i / 4) * 7) % fleetStyles.length)];
        dummy.rotation.set(-(car.slope || 0), angle, 0, "YXZ");
        dummy.scale.set(0.79, 0.84, 0.89);
        dummy.updateMatrix();
        mesh.setMatrixAt(mesh.count++, dummy.matrix);
        continue;
      }
      trim[0].setMatrixAt(trim[0].count++, dummy.matrix);
      put(4, 0, 0.19, 2.51, 0.16, 0.74);
      put(6, 1, 0.15, 0.29, 0.29, 0.92);
      put(7, -1, 0.15, 0.29, 0.29, 0.92);
      put(8, 1.44, 0.24, 0.07, 0.09, 0.78);
      put(3, -1.44, 0.38, 0.04, 0.12, 0.68);
      put(5, 0.98, 1.12, 0.94, 0.06, 0.89);
      put(0, 0, 0.33, 2.85, 0.47, 0.83);
      put(1, 0.98, 0.82, 0.85, 0.54, 0.82);
      put(2, 1.44, 0.39, 0.035, 0.1, 0.61);
      parts[0].setColorAt(trucks, paints[(i * 3) % paints.length]);
      trucks++;
    }
    parts[0].instanceColor.needsUpdate = true;
    for (const m of parts) m.count = trucks;
    for (const m of trim) m.instanceMatrix.needsUpdate = true;
    shadows.instanceMatrix.needsUpdate = true;
    markers.instanceMatrix.needsUpdate = markers.instanceColor.needsUpdate = true;
    for (const m of parts) m.instanceMatrix.needsUpdate = true;
  };
  update.cars = () => cars;
  update.net = () => net;
  update.rebuild = rebuild;
  return update;
}

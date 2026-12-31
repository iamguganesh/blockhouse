import * as THREE from "three";
import { height } from "./config.js";
import { transitVehicle, viaduct } from "./models.js";
import { colours } from "./transit.js";

export function transportView(scene) {
  const base = new THREE.Group(),
    overlay = new THREE.Group();
  scene.add(base, overlay);
  const colors = new Map(),
    dot = new THREE.SphereGeometry(0.36, 10, 7);
  function ink(mode) {
    if (!colors.has(mode))
      colors.set(
        mode,
        new THREE.MeshBasicMaterial({
          color: colours[mode],
          depthTest: false,
          depthWrite: false,
          transparent: true,
        }),
      );
    return colors.get(mode);
  }
  function empty(parent) {
    parent.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.isLine) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    parent.clear();
  }
  function trace(parent, points, mode) {
    const path = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(
        points.map((p) => new THREE.Vector3(p.x, height(p.x, p.z) + 0.39, p.z)),
      ),
      new THREE.LineDashedMaterial({
        color: colours[mode],
        dashSize: 0.66,
        gapSize: 0.28,
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
    );
    path.computeLineDistances();
    path.renderOrder = 20;
    parent.add(path);
  }
  function marker(group, mode) {
    const m = new THREE.Mesh(dot, ink(mode));
    m.renderOrder = 21;
    group.add(m);
    return m;
  }
  return {
    reset(s, lines) {
      empty(base);
      for (const r of lines) {
        if (r.error) continue;
        const mode = r.mode;
        if (mode === "Rail")
          for (const leg of r.legs)
            if (leg.from < leg.to) base.add(viaduct(...leg.path, s.objects));
        r.mesh = transitVehicle(mode, colours[mode]);
        base.add(r.mesh);
        if (mode === "Subway") {
          r.marker = marker(base, mode);
          trace(base, r.stops, mode);
        }
      }
    },
    show(stops = [], plan) {
      empty(overlay);
      for (const p of stops) {
        const m = marker(overlay, plan?.mode || "Bus");
        m.position.set(p.x, height(p.x, p.z) + 0.5, p.z);
      }
      if (plan?.legs)
        for (const leg of plan.legs)
          if (leg.from < leg.to) trace(overlay, leg.path, plan.mode);
    },
    frame(lines, viewLine, visible=()=>true) {
      for (const r of lines) {
        if (r.error) continue;
        r.mesh.visible=visible(r);
        if(!r.mesh.visible){
          if(r.marker) r.marker.visible=false;
          continue;
        }
        r.mesh.position.set(
          r.x,
          r.mode === "Rail"
            ? 4.68
            : r.mode === "Subway"
              ? r.line.id === viewLine
                ? height(r.x, r.z) + 0.5
                : -4
              : height(r.x, r.z) + 0.19 + (r.lift || 0),
          r.z,
        );
        r.mesh.rotation.y = r.angle;
        if (r.marker) r.marker.visible = r.line.id !== viewLine;
        if (r.marker) r.marker.position.set(r.x, height(r.x, r.z) + 0.39, r.z);
      }
    },
  };
}

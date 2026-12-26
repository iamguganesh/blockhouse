import * as THREE from "three";
import { make, apartments } from "./sim.js";
import { height } from "./config.js";

const GAP_X = 6.5, // house is 5 wide, leaves 1.5 for a fence
  GAP_Z = 7.5, // leaves 2.5 for the front entrance
  BUILD_SECONDS = 4;

export const zoneSpec = (kind) => ({
  type: "flat",
  ...(kind === "apartment" && { roomsPerFloor: 5 }),
});

export function zonePlots(from, to, fits) {
  const x0 = Math.min(from[0], to[0]),
    x1 = Math.max(from[0], to[0]),
    z0 = Math.min(from[1], to[1]),
    z1 = Math.max(from[1], to[1]),
    plots = [];
  for (let z = z0 + 2.5; z + 2.5 <= z1; z += GAP_Z)
    for (let x = x0 + 2.5; x + 2.5 <= x1; x += GAP_X)
      if (fits({ type: "flat", x, z, a: 0 })) plots.push([x, z]);
  return plots;
}

export function growZones(s, dt) {
  const zone = s.zones?.[0];
  if (!zone) return false;
  zone.time = (zone.time || 0) + dt;
  if (zone.time < BUILD_SECONDS) return false;
  zone.time = 0;
  const [x, z] = zone.plots.shift();
  const o = make("flat", x, z, 0);
  if (zone.kind === "apartment") apartments(o);
  for (const u of o.units) u.unlisted = true;
  s.objects.push(o);
  if (!zone.plots.length) s.zones.shift();
  return true;
}

export const zoneMarks = new THREE.Group();
const slab = new THREE.BoxGeometry(5, 0.12, 5);
const soil = new THREE.MeshBasicMaterial({
  color: 0xffd05b,
  transparent: true,
  opacity: 0.4,
});
export function drawZones(s, preview = []) {
  zoneMarks.clear();
  const plots = [...(s.zones || []).flatMap((q) => q.plots), ...preview];
  for (const [x, z] of plots) {
    const m = new THREE.Mesh(slab, soil);
    m.position.set(x, height(x, z) + 0.25, z);
    zoneMarks.add(m);
  }
}
import * as THREE from "three";
import { make, apartments, addFloor } from "./sim.js";
import { height, ITEMS } from "./config.js";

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
  if (zone.time < (zone.investor ? 10 : BUILD_SECONDS)) return false;
  zone.time = 0;
  const [x, z] = zone.plots.shift();
  if (zone.investor) {
    const o = { ...make(zone.kind, x, z, zone.a), investor: zone.investor };
    s.objects.push(o);
    s.zones.shift();
    return o;
  }
  const o = make("flat", x, z, 0);
  o.zoned = true;
  o.rich = !!zone.rich;
  if (zone.kind === "apartment") apartments(o);
  if (zone.unlock) {
    Object.assign(o, { special: zone.special, unlock: zone.unlock });
    while (o.floors < 10) addFloor(o);
  }
  if (o.rich) for (const u of o.units) u.quality = 2;
  for (const u of o.units) u.unlisted = true;
  s.objects.push(o);
  if (!zone.plots.length) s.zones.shift();
  return o;
}

export const zoneMarks = new THREE.Group();
const slab = new THREE.BoxGeometry(5, 0.12, 5);
const soil = new THREE.MeshBasicMaterial({
  color: 0x4cefa7,
  depthTest: false,
  depthWrite: false,
  transparent: true,
  opacity: 0.62,
});
const purchased = soil.clone();
purchased.color.set(0xffb741);
export function drawZones(s, preview = []) {
  zoneMarks.clear();
  const plots = [...(s.zones || []).flatMap((q) => q.plots), ...preview];
  for (const [x, z] of plots) {
    const m = new THREE.Mesh(
      slab,
      preview.some(([a, b]) => a === x && b === z) ? soil : purchased,
    );
    m.position.set(x, height(x, z) + 0.25, z);
    const zone = s.zones?.find(
      (q) => q.investor && q.plots[0][0] === x && q.plots[0][1] === z,
    );
    if (zone) {
      m.scale.set(ITEMS[zone.kind].w / 5, 1, ITEMS[zone.kind].d / 5);
      m.rotation.y = zone.a;
    }
    m.renderOrder = 3;
    zoneMarks.add(m);
  }
}

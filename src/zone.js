import { growthFactor } from "./wellbeing.js";
import { ready, readyAt } from "./grid.js";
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

export function zoneDemand(s) {
  let population = 0,
    vacant = 0,
    stores = 0,
    workers = 0,
    industry = 0;
  for (const o of s.objects) {
    if (o.type === "store" && o.cond) stores++;
    if (o.type === "factory" && o.cond) industry++;
    for (const u of o.units || []) {
      if (!u.occupied) vacant++;
      for (const p of u.family || []) {
        population++;
        if (p.age >= 18 && !p.job) workers++;
      }
    }
  }
  const clamp = (v) =>
    Math.max(0, Math.min(100, Math.round(Math.min(100, v) * growthFactor(s))));
  const house = clamp(
    85 -
      18 * vacant +
      Math.min(30, population * 2) +
      (s.jobAccess ? 20 : 0) +
      (s.satisfaction == null ? 15 : 0),
  );
  return {
    house,
    apartment: house,
    store: clamp(population * 18 - stores * 65),
    company: clamp(
      workers * 25 +
        population * 4 -
        s.objects.filter((o) => o.type === "company").length * 45,
    ),
    factory: clamp(workers * 22 + stores * 10 - industry * 35),
  };
}
export function growZones(s, dt, pressure) {
  if (!s.zones?.length || dt <= 0) return false;
  pressure ??= zoneDemand(s);
  // Paid legacy plots and signed investor contracts keep their original timing.
  let rate = 0;
  const index = s.zones.findIndex((z) => {
    rate = z.grid ? pressure[z.kind] / 100 : 1;
    if (!rate) return false;
    if (!z.grid && s.economy) {
      const [x, y] = z.plots[0];
      return readyAt(s, { x, z: y }, z.kind);
    }
    if (z.grid) {
      const i = z.plots.findIndex(
        (p) =>
          (!s.economy || ready(s, p[5], z.kind)) &&
          s.objects.some((o) => o.id === p[5] && o.cond !== 0),
      );
      if (i < 0) return false;
      if (i) [z.plots[0], z.plots[i]] = [z.plots[i], z.plots[0]];
    }
    return true;
  });
  if (index < 0) {
    s.zones[0].paused = true;
    return false;
  }
  if (index) s.zones.unshift(...s.zones.splice(index, 1));
  const zone = s.zones[0];
  zone.paused = false;
  zone.time = (zone.time || 0) + dt * rate;
  if (zone.time < (zone.investor ? 10 : BUILD_SECONDS)) return false;
  zone.time = 0;
  const [x, z, a = 0, lotW, lotD, roadId] = zone.plots.shift();
  if (["company", "factory"].includes(zone.kind) && !zone.investor) {
    const o = {
      ...make(zone.kind, x, z, a),
      roadId,
      lotW,
      lotD,
      zoned: true,
      industry: zone.kind === "factory",
    };
    s.objects.push(o);
    if (!zone.plots.length) s.zones.shift();
    return o;
  }
  if (zone.investor) {
    const o = { ...make(zone.kind, x, z, zone.a), investor: zone.investor };
    s.objects.push(o);
    s.zones.shift();
    return o;
  }
  if (zone.kind === "store") {
    const shop = {
      ...make("store", x, z, a),
      roadId,
      lotW,
      lotD,
      zoned: true,
      level: zone.unlock ? 3 : 1,
      special: zone.special,
      shopStyle: Math.floor(Math.random() * 3),
    };
    s.objects.push(shop);
    if (!zone.plots.length) s.zones.shift();
    return shop;
  }
  const o = make("flat", x, z, a);
  if (lotW) Object.assign(o, { lotW, lotD, roadId });
  o.zoned = true;
  o.rich = !!zone.rich;
  if (zone.kind === "apartment") apartments(o);
  else {
    // Avoid repeating the silhouettes of the nearest three houses.
    const nearby = s.objects
      .filter((b) => b.type === "flat" && !b.roomsPerFloor)
      .map((b) => ({ style: b.style, d: (x - b.x) ** 2 + (z - b.z) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    const choices = [0, 1, 2, 3, 4, 5, 6].filter(
      (style) => !nearby.some((b) => b.style === style),
    );
    o.style = choices[Math.floor(Math.random() * choices.length)];
  }
  if (zone.unlock) {
    Object.assign(o, { special: zone.special, unlock: zone.unlock });
    while (o.floors < 10) addFloor(o);
  }
  if (o.rich) for (const u of o.units) u.quality = 2;
  if (!s.economy) for (const u of o.units) u.unlisted = true;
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
const colors = {
  house: 0x4cefa7,
  apartment: 0x1bb777,
  store: 0x47baff,
  company: 0xb391ff,
  factory: 0xffb637,
};
const zoneMaterials = Object.fromEntries(
  Object.entries(colors).map(([k, c]) => {
    const m = soil.clone();
    m.color.set(c);
    return [k, m];
  }),
);
export function drawZones(s, preview = []) {
  for (const m of zoneMarks.children) if (m.isInstancedMesh) m.dispose();
  zoneMarks.clear();
  for (const zone of [...(s.zones || []), { plots: preview }])
    for (const [x, z, a = 0, w = 5, d = 5] of zone.plots) {
      const m = new THREE.Mesh(slab, zoneMaterials[zone.kind] || soil);
      m.scale.set(w / 5, 1, d / 5);
      m.rotation.y = a;
      m.position.set(x, height(x, z) + 0.25, z);
      if (zone.investor) {
        m.scale.set(ITEMS[zone.kind].w / 5, 1, ITEMS[zone.kind].d / 5);
        m.rotation.y = zone.a;
      }
      m.renderOrder = 3;
      zoneMarks.add(m);
    }
}

const gridMaterial = new THREE.MeshBasicMaterial({
  color: 0xeffff9,
  transparent: true,
  opacity: 0.36,
  depthWrite: false,
  depthTest: false,
});
const selectedMaterial = gridMaterial.clone();
selectedMaterial.color.set(0x12a16d);
selectedMaterial.opacity = 0.77;
export function showCells(cells, chosen, kind) {
  selectedMaterial.color.set(colors[kind]);
  soil.color.set(colors[kind]);
  const selected = new Set(chosen);
  for (const on of [true, false]) {
    const list = cells.filter((q) => selected.has(q) === on);
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(
      slab,
      on ? selectedMaterial : gridMaterial,
      list.length,
    );
    const dummy = new THREE.Object3D();
    list.forEach(({ x, z, a }, i) => {
      dummy.scale.set(0.37, 1, 0.37);
      dummy.position.set(x, height(x, z) + 0.21, z);
      dummy.rotation.y = a;
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.renderOrder = 2;
    zoneMarks.add(mesh);
  }
}

export function refundFor(zone) {
  return zone.plots.reduce((total, p) => total + (p[6] || 0), 0);
}
export function cancelZone(s, zone) {
  const index = s.zones?.indexOf(zone) ?? -1;
  if (index < 0 || !zone.grid) return false;
  s.zones.splice(index, 1);
  s.money += refundFor(zone);
  const key = zone.kind === "house" ? "flat" : zone.kind;
  if ((!s.economy || refundFor(zone)) && s.purchases?.[key])
    s.purchases[key] = Math.max(0, s.purchases[key] - zone.plots.length);
  return true;
}

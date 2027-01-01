import { active, setback } from "./noise.js";
import { farmStart } from "./progression.js";
import { walkRange } from "./shops.js";
import { leased } from "./census.js";
import { growthFactor } from "./wellbeing.js";
import { serviceIssue } from "./grid.js";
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
  const retail = s.objects.filter(o => o.type === "store" && o.cond && !o.abandoned && o.connected !== false);
  let uncovered = 0;
  let population = 0,
    vacant = 0,
    stores = 0,
    workers = 0,
    offices = 0,
    industry = 0,
    farms = 0;
  for (const o of s.objects) {
    if (o.type === "store" && o.cond && !o.abandoned) stores++;
    if (o.type === "company" && o.cond && !o.abandoned) offices+=o.jobs||24;
    if (o.type === "factory" && o.cond && !o.abandoned) industry+=o.jobs||16;
    if (o.type === "farm" && o.cond && !o.abandoned) farms+=o.jobs||5;
    const before = population;
    for (const u of o.units || []) {
      if (!leased(u)) vacant++;
      population += u.locals || 0;
      for (const p of u.family || []) {
        population++;
        if (p.age >= 18 && !p.job && !p.regionalJob) workers++;
      }
    }
    if (population > before && !retail.some(shop => shop.marketId === o.marketId &&
        Math.hypot(o.x-shop.x,o.z-shop.z) <= walkRange)) uncovered += population-before;
  }
  // Four retail hours, four checkouts per worker per hour, 40% shop daily.
  const capacity = retail.reduce((n,o) => n + 40*(o.jobs || 2),0);
  workers = s.census?.seeking ?? workers;
  const clamp = (v) =>
    Math.max(0, Math.min(100, Math.round(Math.min(100, v) * growthFactor(s))));
  // Families are less likely to move in when children cannot get a seat.
  const shortage=Math.min(1,(s.schoolShort||0)/Math.max(1,population*.16));
  const house = clamp(
    85 - (s.peak>=150 ? 42*shortage : 0) -
      (18 * vacant) / Math.max(1, population / 30) +
      Math.min(30, population * 2) +
      (s.jobAccess ? 20 : 0) +
      (s.satisfaction == null ? 15 : 0),
  );
  return {
    house,
    apartment: house,
    store: clamp(Math.max(uncovered, population-capacity) * 18),
    // Local consumption can sustain a first producer even at full employment.
    // Vacancies encourage growth, but cannot create unlimited empty districts.
    company: clamp(Math.min(population*.55+workers*2,100+workers)-offices*2),
    farm: s.peak>=farmStart
      ? clamp(population*.32+stores*10+Math.min(workers*2,20)-farms*7)
      : 0,
    factory: clamp(population*.22+stores*14+Math.min(workers*22,36)-industry*5),
  };
}
export const zoneNames = {
  house: "Residential",
  apartment: "Apartments",
  store: "Commercial",
  factory: "Industrial",
  farm: "Agriculture",
  company: "Office",
};
export function inspectPlots(s, pressure = zoneDemand(s)) {
  const roads = new Map(
    s.objects.filter((o) => o.type === "road").map((r) => [r.id, r]),
  );
  const noisy = s.objects.filter(o => active(o) || (o.type==="factory" && o.cond && !o.abandoned));
  const issues = new Map();
  return (z, p) => {
    const [x, y, , , lotD, id] = p;
    if (z.grid && id != null) {
      const r = roads.get(id);
      if (!r) return "Street removed · release and rezone this lot";
      if (r.cond === 0) return "Repair the frontage road";
    }
    if (s.economy) {
      const key = z.kind + "/" + id;
      let issue = id != null ? issues.get(key) : null;
      if (issue == null) {
        issue = serviceIssue(s, z.kind, id, { x, z: y, lotD });
        if (id != null) issues.set(key, issue);
      }
      if (issue) return issue;
    }
    if (z.kind==="house" || z.kind==="apartment") {
      const source = noisy.find(o=>Math.hypot(o.x-x,o.z-y)<setback(o));
      if (source) return "Excessive noise · Keep homes "+setback(source)+" m from "+
        (source.type==="factory"?"factories":"power equipment");
    }
    if (z.grid && !pressure[z.kind]) {
      if (s.satisfaction < 40) return "Restore satisfaction to 40%";
      if (z.kind === "store")
        return "More customers needed · fill housing first";
      if (z.kind === "farm")
        return s.peak < farmStart
          ? `Unlock agriculture at ${farmStart} residents`
          : "Crop demand covered · grow housing or shops";
      if (z.kind === "factory") return "Industry demand covered · grow housing or shops";
      if (z.kind === "company") return "Existing offices have enough jobs";
      return "Housing demand is low · fill vacant homes first";
    }
    return "";
  };
}
// Use the same eligibility checks as construction, including network capacity.
export function previewLots(s, pressure, kind, plots) {
  if (!plots.length) return "";
  const inspect = inspectPlots(s, pressure);
  const reasons = new Map();
  let ready = 0;
  for (const plot of plots) {
    const reason = inspect({ kind, grid: true }, plot);
    if (!reason) ready++;
    else reasons.set(reason, (reasons.get(reason) || 0) + 1);
  }
  const common = [...reasons].sort((a, b) => b[1] - a[1])[0];
  return `<section class="lotPreview">
    <b>${ready} ready · ${plots.length - ready} waiting</b>
    <progress max="${plots.length}" value="${ready}"></progress>
    <small>${common ? common[0] + " (" + common[1] + ")" : "Ready now. Lots build one at a time."}</small>
  </section>`;
}

export function growZones(s, dt, pressure) {
  if (!s.zones?.length || dt <= 0) return false;
  pressure ??= zoneDemand(s);
  let rate = 0;
  const issue = inspectPlots(s, pressure);
  const index = s.zones.findIndex((z) => {
    if (!z.plots.length) return false;
    const i = z.grid
      ? z.plots.findIndex((p) => !issue(z, p))
      : issue(z, z.plots[0])
        ? -1
        : 0;
    if (i < 0) return false;
    if (i) [z.plots[0], z.plots[i]] = [z.plots[i], z.plots[0]];
    rate = z.grid
      ? Math.max(0.15, pressure[z.kind] / 100) *
        Math.min(6, 1 + (s.census?.population || 0) / 500)
      : 1;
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
  // Give other districts a turn after each finished lot.
  if (zone.plots.length && s.zones.length > 1 && zone.grid)
    s.zones.push(s.zones.shift());
  if (["company", "factory", "farm"].includes(zone.kind) && !zone.investor) {
    const o = {
      ...make(zone.kind, x, z, a),
      roadId,
      lotW,
      lotD,
      zoned: true,
      architecture: zone.architecture,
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
  o.architecture=zone.architecture;
  if (zone.infill) o.infill=true;
  if (zone.rows || (zone.infill && (lotW<3.8 || lotD<3.8))) o.terrace=true;
  o.rich = !!zone.rich;
  if (zone.kind === "apartment") apartments(o);
  else {
    // Avoid repeating the silhouettes of the nearest three houses.
    const nearby = s.objects
      .filter((b) => b.type === "flat" && !b.roomsPerFloor)
      .map((b) => ({ style: b.style, d: (x - b.x) ** 2 + (z - b.z) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    const palette = zone.architecture==="Modern" ? [1,3,6] :
      zone.architecture==="Garden" ? [0,2,4,5] : [0,1,2,3,4,5,6];
    const choices = palette.filter(
      (style) => !nearby.some((b) => b.style === style),
    );
    if (!choices.length) choices.push(...palette);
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
  farm: 0xb6dc48,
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
  const grouped = new Map();
  const dummy = new THREE.Object3D();
  for (const zone of [...(s.zones || []), { plots: preview }]) {
    const mat = zoneMaterials[zone.kind] || soil;
    if (!grouped.has(mat)) grouped.set(mat, []);
    const matrices = grouped.get(mat);
    for (const [x, z, a = 0, w = 5, d = 5] of zone.plots) {
      const dims = zone.investor ? ITEMS[zone.kind] : { w, d };
      dummy.scale.set(dims.w / 5, 1, dims.d / 5);
      dummy.rotation.y = zone.investor ? zone.a : a;
      dummy.position.set(x, height(x, z) + 0.25, z);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
    }
  }
  for (const [material, list] of grouped)
    if (list.length) {
      const m = new THREE.InstancedMesh(slab, material, list.length);
      list.forEach((matrix, i) => m.setMatrixAt(i, matrix));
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
const gapMaterial = selectedMaterial.clone();
gapMaterial.color.set(0xffbc42);
export function showCells(cells, chosen, kind, gaps = []) {
  selectedMaterial.color.set(colors[kind]);
  soil.color.set(colors[kind]);
  const selected = new Set(chosen);
  const gold = new Set(gaps.map(q => q.x + ":" + q.z));
  const groups = new Map([[gapMaterial, []], [selectedMaterial, []], [gridMaterial, []]]);
  for (const q of cells) {
    const material = gold.size && gold.has(q.x + ":" + q.z) ? gapMaterial :
      selected.has(q) ? selectedMaterial : gridMaterial;
    groups.get(material).push(q);
  }
  for (const [material, list] of groups) {
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(
      slab,
      material,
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
  return releasePlots(s, zone, () => true);
}
export function releasePlots(s, zone, matches) {
  const index = s.zones?.indexOf(zone) ?? -1;
  if (index < 0 || !zone.grid) return false;
  const removed = zone.plots.filter(matches);
  if (!removed.length) return false;
  const refund = refundFor({ plots: removed });
  if (removed.length === zone.plots.length) s.zones.splice(index, 1);
  else {
    if (matches(zone.plots[0])) zone.time = 0;
    zone.plots = zone.plots.filter(p => !matches(p));
  }
  s.money += refund;
  const key = zone.kind === "house" ? "flat" : zone.kind;
  if ((!s.economy || refund) && s.purchases?.[key])
    s.purchases[key] = Math.max(0, s.purchases[key] - removed.length);
  return true;
}

import { highwayTraffic } from "./highway.js";
import { street, snap, atDistance, accessRoute, network } from "./roads.js";
import {
  balances,
  collect,
  rememberBuild,
  undo,
  refundable,
  wishes,
  nextRequest,
  requester,
  nearby,
} from "./progress.js";
import { shuttle } from "./community.js";
import { assignCars, drive, driveway } from "./traffic.js";
import { zonePlots, growZones, zoneMarks, drawZones } from "./zone.js";
import { batch, gesture } from "./models.js";
import {
  people,
  activePeople,
  homes,
  facility,
  settle,
  routines,
  resolveVisits,
  walk,
  event,
  blocked,
  contains,
} from "./life.js";
import { person } from "./models.js";
import * as THREE from "three";
import {
  ITEMS,
  unlocks,
  price,
  label,
  upkeep,
  height,
  edge,
  box2,
  LAKES,
  WOODS,
} from "./config.js";
import { model, glowMats, car } from "./models.js";
import {
  addFloor,
  occupancy,
  applications,
  accrue,
  setRent,
  announceRent,
  raisedRent,
  leaveChance,
  nextMonthDay,
  linked,
  make,
  fresh,
  load,
  save,
  demand,
  tick,
} from "./sim.js";
const $ = (id) => document.getElementById(id);
function newTown() {
  const s = fresh();
  if (
    navigator.deviceMemory <= 4 ||
    navigator.hardwareConcurrency <= 4 ||
    matchMedia("(pointer:coarse)").matches
  )
    s.graphics = "low";
  return s;
}
let state = load() || newTown(),
  speed = 1,
  sel = null,
  build = null;
const renderer = new THREE.WebGLRenderer({
  antialias: state.graphics !== "low",
  powerPreference: "low-power",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(),
  cam = new THREE.OrthographicCamera(),
  target = new THREE.Vector3();
const hemi = new THREE.HemisphereLight(0xfff4e0, 0x56705a, 1.6),
  sun = new THREE.DirectionalLight(0xffe2b8, 2);
sun.position.set(-12, 24, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -34,
  right: 34,
  top: 34,
  bottom: -34,
});
scene.add(hemi, sun);
const inside = (list, x, z, pad) =>
  list.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + pad);
const lg = new THREE.PlaneGeometry(180, 180, 220, 220);
lg.rotateX(-Math.PI / 2);
{
  const p = lg.attributes.position,
    cols = [],
    c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, height(x, z));
    c.set(
      inside(LAKES, x, z, 1.2)
        ? 0xd9c692
        : inside(WOODS, x, z, 1)
          ? 0x557f45
          : Math.hypot(x, z) < edge(Math.atan2(z, x))
            ? 0x8fbc62
            : 0x6b9752,
    ).offsetHSL(
      Math.sin(x * 0.31 + z * 0.17) * 0.012,
      0,
      Math.sin(x * 1.7) * Math.sin(z * 2.3) * 0.025 +
        Math.sin(x * 0.23) * Math.sin(z * 0.29) * 0.03,
    );
    cols.push(c.r, c.g, c.b);
  }
  lg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  lg.computeVertexNormals();
}
// Share terrain positions, colors and normals across both detail levels.
const fullIndex = lg.index,
  coarse = [];
for (let z = 0; z < 220; z += 2)
  for (let x = 0; x < 220; x += 2) {
    const a = z * 221 + x,
      b = a + 442;
    coarse.push(a, b, a + 2, b, b + 2, a + 2);
  }
const lowIndex = new THREE.Uint16BufferAttribute(coarse, 1);
const land = new THREE.Mesh(
  lg,
  new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
);
land.receiveShadow = true;
const world = new THREE.Group();
scene.add(land, world, sun.target);
const water = new THREE.MeshStandardMaterial({
  color: 0x3e93b0,
  roughness: 0.12,
  metalness: 0.25,
  transparent: true,
  opacity: 0.88,
});
for (const [x, z, r] of LAKES) {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r * 0.92, 64).rotateX(-Math.PI / 2),
    water,
  );
  m.position.set(x, -0.22, z);
  scene.add(m);
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const foliage = [];
let lastView = null;
function trimFoliage() {
  const low = state.graphics === "low";
  const radius =
    Math.hypot(cam.right, cam.top / Math.sin(pitch)) / cam.zoom + 8;
  if (
    lastView &&
    lastView.low === low &&
    (!low ||
      (Math.abs(lastView.radius - radius) < 3 &&
        Math.hypot(lastView.x - target.x, lastView.z - target.z) < 4))
  )
    return;
  lastView = { low, radius, x: target.x, z: target.z };
  for (const { m, spots, source } of foliage) {
    let count = 0;
    const out = m.instanceMatrix.array;
    for (let i = 0; i < spots.length; i++) {
      const [x, z] = spots[i];
      if (
        low &&
        ((x - target.x) ** 2 + (z - target.z) ** 2 > radius * radius ||
          (cam.zoom < 0.6 && i % 2))
      )
        continue;
      out.set(source.subarray(i * 16, i * 16 + 16), 16 * count++);
    }
    m.count = count;
    m.instanceMatrix.needsUpdate = true;
  }
}
function scatter(geo, color, spots, lift, sx, sy) {
  const m = new THREE.InstancedMesh(
      geo,
      new THREE.MeshStandardMaterial({ color, roughness: 1 }),
      spots.length,
    ),
    d = new THREE.Object3D();
  spots.forEach(([x, z, k], i) => {
    d.position.set(x, height(x, z) + lift * k, z);
    d.scale.set(sx * k, sy * k, sx * k);
    d.updateMatrix();
    m.setMatrixAt(i, d.matrix);
  });
  m.computeBoundingSphere();
  foliage.push({ m, spots, source: m.instanceMatrix.array.slice() });
  m.castShadow = sy > 1;
  m.receiveShadow = true;
  scene.add(m);
}
const free = (x, z) =>
  !inside(LAKES, x, z, 1) &&
  Math.abs(z + 40) > 3.4 &&
  !(Math.abs(z - 2.5) < 3 && x > -11);
const woods = [];
for (const [a, b, r] of WOODS)
  for (let i = 0; i < r * r * 0.8; i++) {
    const t = rnd() * 7,
      q = Math.sqrt(rnd()) * r,
      x = a + Math.cos(t) * q,
      z = b + Math.sin(t) * q;
    if (free(x, z)) woods.push([x, z, 0.7 + rnd() * 0.7]);
  }
for (let i = 0; i < 650; i++) {
  const t = rnd() * 7,
    q = edge(t) + 1 + rnd() * 24,
    x = Math.cos(t) * q,
    z = Math.sin(t) * q;
  if (free(x, z)) woods.push([x, z, 0.8 + rnd() * 0.8]);
}
scatter(
  new THREE.CylinderGeometry(0.5, 0.7, 1, 7),
  0x74503a,
  woods,
  0.5,
  0.35,
  1.2,
);
scatter(new THREE.ConeGeometry(0.5, 1, 9), 0x3f7048, woods, 1.6, 2, 2.1);
scatter(new THREE.ConeGeometry(0.5, 1, 9), 0x5a9155, woods, 2.5, 1.4, 1.7);
const tufts = (n, keep) => {
  const a = [];
  while (a.length < n) {
    const x = rnd() * 120 - 60,
      z = rnd() * 120 - 60;
    if (keep(x, z)) a.push([x, z, 0.6 + rnd() * 0.8]);
  }
  return a;
};
const open = (x, z) => free(x, z) && Math.hypot(x, z) > 12;
scatter(
  new THREE.ConeGeometry(0.5, 1, 5),
  0x79a94f,
  tufts(1200, open),
  0.15,
  0.25,
  0.35,
);
scatter(
  new THREE.IcosahedronGeometry(0.5, 0),
  0xf3e3a0,
  tufts(250, open),
  0.12,
  0.2,
  0.2,
);
scatter(
  new THREE.IcosahedronGeometry(0.5, 0),
  0x9a958c,
  tufts(120, open),
  0.1,
  0.8,
  0.5,
);
const brake = new THREE.MeshBasicMaterial({ color: 0xff3524 });
const fleet = new Map();
let active = [],
  residents = [],
  byId,
  properties;
function sync() {
  residents = people(state);
  active = activePeople(state);
  const peak = state.peak || 0;
  state.peak = Math.max(peak, residents.length);
  for (const item of unlocks)
    if (peak < item.unlock && state.peak >= item.unlock)
      note("Unlocked · " + item.special);
  byId = new Map(residents.map((p) => [p.id, p]));
  properties = new Map(
    state.objects.map((o, i) => [
      o.id,
      { o, base: world.children[i].children[0]?.position.y || 0 },
    ]),
  );
  assignCars(state);
  for (const [id, m] of fleet)
    if (!state.vehicles[id]) {
      scene.remove(m);
      fleet.delete(id);
    }
  for (const c of Object.values(state.vehicles)) {
    if (!fleet.has(c.id)) {
      const m = new THREE.Group();
      car(m, 0, 0, [0xc4553d, 0x3f6f9c, 0xf2b84b][c.id % 3], 0);
      m.userData.tail = m.children[0].children.filter((n) => n.position.z < -1);
      for (const lamp of m.userData.tail) lamp.userData.normal = lamp.material;
      fleet.set(c.id, m);
      scene.add(m);
    }
  }
}
function traffic(dt) {
  drive(state, dt);
  for (const c of Object.values(state.vehicles)) {
    const m = fleet.get(c.id);
    m.visible = !["Away", "Blocked"].includes(c.status);
    if (!m.visible) continue;
    const f = properties.get(c.lot);
    const blend = THREE.MathUtils.clamp(
      (3 - Math.hypot(c.x - c.bay.x, c.z - c.bay.z)) / 1.5,
      0,
      1,
    );
    const ground =
      height(c.x, c.z) +
      (state.objects.some((r) => r.highway && contains(r, c)) ? 0.24 : 0.12);
    m.position.set(c.x, ground + (f.base + 0.09 - ground) * blend, c.z);
    m.scale.setScalar(c.scale);
    m.rotation.y = c.angle;
    const dx = Math.sin(c.angle) * 0.6,
      dz = Math.cos(c.angle) * 0.6;
    m.children[0].rotation.x =
      (1 - blend) *
      Math.atan2(height(c.x - dx, c.z - dz) - height(c.x + dx, c.z + dz), 1.2);
    for (const lamp of m.userData.tail)
      lamp.material = c.braking ? brake : lamp.userData.normal;
    if (sel?.id === c.lot && m.userData.status !== c.status) refresh();
    m.userData.status = c.status;
  }
}

const mark = new THREE.Mesh(
  new THREE.BoxGeometry(1, 0.15, 1),
  new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.55,
    depthTest: false,
  }),
);
mark.visible = false;
scene.add(mark);
scene.add(zoneMarks);
function draw() {
  outline();
  drawZones(state, build?.to ? zonePlots(build.from, build.to, fits) : []);
  world.traverse((m) => {
    if (m.userData.own) m.geometry.dispose();
    if (m.isInstancedMesh) m.dispose();
  });
  world.clear();
  for (const o of state.objects) world.add(batch(model(o)));
  sync();
}
function resize() {
  sun.castShadow = state.graphics === "high";
  renderer.shadowMap.enabled = sun.castShadow;
  lg.setIndex(state.graphics === "low" ? lowIndex : fullIndex);
  rainGeo.setDrawRange(0, state.graphics === "low" ? 150 : 600);

  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      state.graphics === "high"
        ? 2
        : state.graphics === "medium"
          ? 1.4
          : Math.min(1, Math.sqrt(300000 / (innerWidth * innerHeight))),
    ),
  );
  renderer.setSize(innerWidth, innerHeight);
  const h = innerWidth < 600 ? 18 : 16,
    w = (h * innerWidth) / innerHeight;
  Object.assign(cam, { left: -w, right: w, top: h, bottom: -h });
  cam.updateProjectionMatrix();
}
const note = (t) => {
  $("note").textContent = t;
  clearTimeout(note.t);
  note.t = setTimeout(() => ($("note").textContent = ""), 3500);
};
const cash = (n) =>
  (n < 0 ? "−" : "") + "₹" + Math.abs(n).toLocaleString("en-IN");
const wishRing = new THREE.LineLoop(
  new THREE.BufferGeometry(),
  new THREE.LineBasicMaterial({
    color: 0xffd05b,
    depthTest: false,
    transparent: true,
    opacity: 0.9,
  }),
);
wishRing.visible = false;
wishRing.renderOrder = 4;
scene.add(wishRing);
function highlight(home) {
  target.set(home.x, 0, home.z);
  const pts = Array.from({ length: 100 }, (_, i) => {
    const x = home.x + 12 * Math.cos((i * Math.PI) / 50),
      z = home.z + 12 * Math.sin((i * Math.PI) / 50);
    return new THREE.Vector3(x, height(x, z) + 0.2, z);
  });
  wishRing.geometry.dispose();
  wishRing.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  wishRing.visible = true;
}
function board() {
  close();
  const source = requester(state);
  const reputation =
    '<section class="standing">♥ ' +
    (state.favours || 0) +
    " favours · +" +
    Math.min(20, (state.favours || 0) * 2) +
    "% rental interest</section>";
  if (!source) {
    const t = state.thanks;
    panel(
      "<b>Neighbourhood</b><strong>♥ " +
        (state.favours || 0) +
        "</strong><p>" +
        (t
          ? t.name +
            " enjoyed the " +
            ITEMS[t.type].name.toLowerCase() +
            ". You earned " +
            cash(t.reward) +
            "."
          : "When families move in, they’ll share ideas for the neighbourhood here.") +
        "</p>" +
        reputation,
      [["Close", close]],
    );
    return;
  }
  const { home, resident } = source,
    type = state.request.type;
  const [wish, reward] = wishes[type];
  const spot = state.objects.find(
    (o) => o.type === type && o.cond > 0 && nearby(home, o),
  );
  const item = ITEMS[type];
  highlight(home);
  panel(
    "<b>" +
      resident.name +
      "</b><strong>+ " +
      cash(reward) +
      "</strong><blockquote>“" +
      wish +
      "”</blockquote><small>" +
      (spot
        ? "Waiting for a visit. Keep the entrance clear."
        : "Place a " +
          item.name.toLowerCase() +
          " inside the gold ring. Earn the reward on their first visit.") +
      "</small>" +
      reputation,
    [
      spot
        ? ["Show place", () => focus(spot)]
        : [
            "Build · " + cash(item.cost),
            () => {
              close();
              highlight(home);
              build = {
                type,
                a: 0,
                group: groups.find(([, , entries]) =>
                  entries.some(([t]) => t === type),
                )[0],
              };
              bar();
              refresh();
            },
          ],
      ["Resident", () => profile(resident)],
      ["Close", close],
    ],
  );
}
function finances() {
  close();
  const b = balances(state);
  const row = (title, value) =>
    '<section class="ledger"><span>' +
    title +
    "</span><b>" +
    cash(value) +
    "</b></section>";
  const history = (state.statements || [])
    .map(
      (r) =>
        "<details><summary>Month " +
        r.month +
        " · " +
        cash(r.net) +
        "</summary>" +
        row("Rent", r.rent) +
        row("Sales", r.sales) +
        row("Upkeep", -r.upkeep) +
        "</details>",
    )
    .join("");
  panel(
    "<b>Operating balance</b><strong>" +
      cash(b.net) +
      "</strong><small>Month " +
      Math.ceil(state.day / 30) +
      " · " +
      b.occupied +
      "/" +
      b.total +
      " leased</small>" +
      row("Rent earned", b.rent) +
      row("Shop sales", b.sales) +
      row("Monthly upkeep", -b.upkeep) +
      "<small>Already collected " +
      cash(state.collected || 0) +
      ". Remaining rent and sales settle on day 30. Building costs are separate.</small>" +
      history,
    [
      [
        "Collect " + cash(b.available),
        () => {
          const amount = collect(state);
          save(state);
          hud();
          finances();
          note("Collected " + cash(amount));
        },
        !b.available,
      ],
      ["Close", close],
    ],
  );
  screen = finances;
}
$("money").onclick = finances;
$("requests").onclick = board;
function undoBuild() {
  const item = refundable(state);
  if (!item || !undo(state)) {
    note("Undo expired or property in use");
    close();
    return;
  }
  const amount = price(item);
  close();
  changed();
  note("Refunded " + cash(amount));
}
function undoOptions() {
  return refundable(state)
    ? [["Undo · " + cash(state.lastBuild.cost), undoBuild]]
    : [];
}

let previousThanks;
function hud() {
  nextRequest(state);
  const req = $("requests");
  req.textContent = state.request ? "♥ Request" : "♥ " + (state.favours || 0);
  req.classList.toggle("active", !!state.request);
  if (
    previousThanks !== undefined &&
    previousThanks < (state.favours || 0) &&
    state.thanks
  ) {
    note(state.thanks.name + " · Thank you! +" + cash(state.thanks.reward));
    save(state);
  }
  previousThanks = state.favours || 0;

  $("status").textContent =
    String(Math.floor(state.clock)).padStart(2, "0") +
    ":00 · " +
    state.weather +
    " " +
    event(state);
  $("manage").textContent = "Town";
  $("population").textContent = "Pop. " + residents.length.toLocaleString();
  $("money").textContent = "₹" + state.money.toLocaleString("en-IN");
  $("date").textContent =
    `M${Math.ceil(state.day / 30)} · D ${((state.day - 1) % 30) + 1}`;
}
const corners = (o) => {
  const { w, d } = box2(o),
    c = Math.cos(o.a),
    n = Math.sin(o.a);
  return [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].map(([i, j]) => [
    o.x + ((i * w) / 2) * c + ((j * d) / 2) * n,
    o.z - ((i * w) / 2) * n + ((j * d) / 2) * c,
  ]);
};
const hit = (a, b) => {
  const A = corners(a),
    B = corners(b);
  return [a.a, a.a + Math.PI / 2, b.a, b.a + Math.PI / 2].every((t) => {
    const f = (P) => P.map(([x, z]) => x * Math.cos(t) - z * Math.sin(t)),
      p = f(A),
      q = f(B);
    return (
      Math.max(...p) > Math.min(...q) + 0.05 &&
      Math.max(...q) > Math.min(...p) + 0.05
    );
  });
};
const fits = (b) =>
  [
    ...corners(b),
    [b.x, b.z],
    ...Array.from({ length: Math.ceil(b.len || 0) }, (_, i) => [
      b.x + (i - b.len / 2) * Math.cos(b.a),
      b.z - (i - b.len / 2) * Math.sin(b.a),
    ]),
  ].every(
    ([x, z]) =>
      Math.hypot(x, z) <= state.radius &&
      Math.hypot(x, z) < edge(Math.atan2(z, x)) &&
      !inside(LAKES, x, z, 0.5) &&
      !inside(WOODS, x, z, 0),
  ) &&
  !state.zones?.some((q) =>
    q.plots.some(([x, z]) => hit({ type: "flat", x, z, a: 0 }, b)),
  ) &&
  !state.objects.some(
    (o) =>
      o !== b.original &&
      !(o.type === "road" && !o.highway && b.type === "gate") &&
      !(b.type === "road" && o.type === "gate") &&
      !(ITEMS[o.type].line && ITEMS[b.type].line) &&
      hit(o, b),
  );
function showMark(o, color) {
  const { w, d } = box2(o);
  mark.position.set(o.x, height(o.x, o.z) + 0.3, o.z);
  mark.rotation.y = o.a;
  mark.scale.set(w, 1, d);
  mark.material.color.set(color);
  mark.visible = true;
}
function panel(html, actions = []) {
  const p = $("panel");
  p.hidden = !html;
  p.innerHTML = html || "";
  if (!html) return;
  const row = document.createElement("div");
  for (const [label, fn, off] of actions) {
    const b = document.createElement("button");
    b.textContent = label;
    b.disabled = !!off;
    b.onclick = fn;
    row.append(b);
  }
  p.append(row);
}
function close() {
  wishRing.visible = false;
  planLayer.clear();
  drawZones(state);
  if (follow) {
    cam.zoom = 1;
    zoom(1);
  }
  follow = screen = null;
  sel = build = null;
  mark.visible = false;
  panel();
  bar();
}
function spend(n) {
  if (state.money < n) {
    note(`You need ₹${n - state.money} more`);
    return false;
  }
  state.money -= n;
  return true;
}
let floor = 0,
  follow = null,
  debug = false,
  screen = null;
function focus(o) {
  close();
  floor = 0;
  sel = o;
  target.set(o.x, 0, o.z);
  refresh();
}
function overview(tab = "Homes") {
  close();
  const assets = state.objects.filter(
    (o) => !o.fixed && (tab === "Homes" ? o.units : !o.units),
  );
  const actions =
    tab === "People"
      ? people(state).map((p) => [
          p.name + " · " + p.activity,
          () => profile(p),
        ])
      : assets.map((o, i) => [
          label(o) +
            " " +
            (i + 1) +
            " · " +
            (o.units
              ? occupancy(o).filled +
                "/" +
                o.units.length +
                " leased" +
                (o.rentNotice ? " · Rent notice" : "")
              : Math.round(o.cond) + "%"),
          () => focus(o),
        ]);
  const rent = homes(state).reduce(
      (a, { u }) => a + (u.occupied ? u.rent : 0),
      0,
    ),
    cost = state.objects.reduce((a, o) => a + upkeep(o), 0);
  panel(
    "<b>Town</b><strong>₹" +
      rent +
      " rent / mo</strong><div>Upkeep ₹" +
      cost +
      " · Earned ₹" +
      Math.round(state.rentEarned || 0) +
      "</div>",
    [
      ...["Homes", "Places", "People"].map((t) => [
        t,
        () => overview(t),
        tab === t,
      ]),
      ["Land", landShop],
      ["Finances", finances],
      ["Close", close],
      ...actions,
    ],
  );
}
function doing(p) {
  const b = state.objects.find((o) => o.id === p.dest);
  if (p.movingIn) return "Moving in";
  if (p.path?.length && b)
    return "Heading to " + ITEMS[b.type].name.toLowerCase() + " · " + p.plan;
  return p.activity;
}
function profile(p) {
  close();
  screen = () => (people(state).includes(p) ? profile(p) : close());
  const family = homes(state).find(({ u }) => u.family?.includes(p));
  const friends = people(state)
    .filter((q) => q.id in p.relations)
    .map((q) => q.name + " " + p.relations[q.id]);
  panel(
    `<b>${p.name}</b> · ${p.trait} · ${p.interest || ""}<p>${doing(p)}<br>${p.why || ""}</p><p>Recent activities · ${
      p.history
        ?.slice(0, 3)
        .map((h) => h.action)
        .join(" → ") || "Settling in"
    }</p><p>Household · ${family.u.family.map((q) => q.name).join(", ")}<br>Satisfaction ${demand(state, family.o, family.u).score}% · Social mood ${p.mood}<br>Relationships · ${friends.join(", ") || "No contacts yet"}</p>${rentReaction(family.o, family.u)}`,
    [
      [
        "Follow",
        () => {
          close();
          follow = p;
          cam.zoom = 2;
          zoom(1);
          panel("Following " + p.name, [["Stop", close]]);
        },
      ],
      ["Home", () => focus(family.o)],
      ["Close", close],
    ],
  );
}
function changed() {
  settle(state);
  for (const p of people(state)) {
    const b = state.objects.find((o) => o.id === p.dest);
    if (
      !b ||
      (p.path?.length && !p.movingIn && !p.meeting) ||
      p.activity === "Blocked" ||
      (contains(b, p) && b.type === "flat")
    )
      delete p.dest;
  }
  routines(state);
  draw();
  save(state);
  hud();
  refresh();
}
function rentForm(o, u, apply, roomOnly = false) {
  const d = demand(state, o, u);
  panel(
    '<b>Monthly rent</b><strong id="amount">₹' +
      u.rent +
      '</strong><input aria-label="Monthly rent" id="rent" type="range" min="100" max="5000" step="50" value="' +
      u.rent +
      '"><div>Local rent ₹' +
      d.fair +
      '<span id="interest"></span></div>',
    [
      [
        "Set rent",
        () => {
          if (roomOnly && u.occupied && Number($("rent").value) > u.rent)
            return announcement(o, u);
          apply(Number($("rent").value));
        },
      ],
      ["Cancel", refresh],
    ],
  );
  const control = $("rent");
  if (roomOnly && u.occupied) {
    control.max = u.rent;
    control.insertAdjacentHTML(
      "afterend",
      "<small>Use Announce for building-wide increases next month.</small>",
    );
  }
  control.oninput = () => {
    const rent = Number(control.value);
    $("amount").textContent = "₹" + rent;
    $("interest").innerHTML = gauge(demand(state, o, { ...u, rent }).chance);
  };
  control.oninput();
}
function gauge(chance) {
  const rate =
    chance < 0.01
      ? "Rare"
      : chance < 0.09
        ? "Low"
        : chance < 0.25
          ? "Steady"
          : chance < 0.55
            ? "High"
            : "Very high";
  return (
    '<meter min="0" max="1" value="' +
    Math.sqrt(chance) +
    '"></meter> ' +
    rate +
    " demand"
  );
}
function roomTitle(o, i) {
  const n = o.roomsPerFloor || 1;
  return n === 1
    ? "Floor " + (i + 1)
    : "Floor " + (Math.floor(i / n) + 1) + " · Room " + ((i % n) + 1);
}
function rentReaction(o, u) {
  if (!o.rentNotice) return "";
  const { amount } = o.rentNotice;
  const next = raisedRent(u, amount);
  if (next === u.rent) return "<small>Rent stays at ₹5,000 next month.</small>";
  const risk = leaveChance(state, o, u, amount);
  const line =
    risk > 0.55
      ? "We may need to find another place."
      : risk > 0.23
        ? "Let’s check the budget before we renew."
        : "I think we can stay here.";
  return `<blockquote>₹${next} next month? ${line}</blockquote>`;
}
function announcement(o, u) {
  const max =
    5000 -
    Math.min(
      ...o.units.filter((unit) => !unit.unlisted).map((unit) => unit.rent),
    );
  const pending = o.rentNotice;
  const live = linked(state);
  const day = nextMonthDay(state);
  function finish(msg) {
    save(state);
    refresh();
    note(msg);
  }
  panel(
    `<b data-submenu>Rent announcement</b><strong id="increase"></strong>
    <blockquote>From month ${Math.ceil(day / 30)}, monthly rent in this building will rise by <span id="delta"></span> per room.</blockquote>
    <input id="rent" aria-label="Increase per room" type="range" min="50" max="${max}" step="50" value="${Math.min(max, pending?.amount || 100)}">
    <div id="preview"></div>
    <small>Includes listed vacancies. Maximum ₹5,000. Each family decides on day 30 whether to renew or move out.</small>`,
    [
      [
        pending ? "Update notice" : "Announce",
        () => {
          if (!announceRent(state, o, Number($("rent").value)))
            return refresh();
          finish("Notice posted · Month " + Math.ceil(day / 30));
        },
      ],
      ...(pending
        ? [
            [
              "Withdraw",
              () => {
                delete o.rentNotice;
                finish("Rent notice withdrawn");
              },
            ],
          ]
        : []),
      ["Back", refresh],
    ],
  );
  const control = $("rent");
  control.oninput = () => {
    const amount = Number(control.value);
    $("increase").textContent = "+₹" + amount;
    $("delta").textContent = "₹" + amount;
    const affected = o.units.filter(
      (unit) => unit.occupied && unit.rent < 5000,
    );
    const risk =
      affected.reduce(
        (sum, unit) => sum + leaveChance(state, o, unit, amount, live),
        0,
      ) / Math.max(1, affected.length);
    $("preview").textContent =
      roomTitle(o, floor) + " · ₹" + u.rent + " → ₹" + raisedRent(u, amount);
    if (affected.length)
      $("preview").textContent +=
        " · " +
        (risk > 0.55 ? "High" : risk > 0.23 ? "Moderate" : "Low") +
        " move-out risk";
  };
  control.oninput();
}
function renewalSummary(o) {
  const report = o.renewals;
  if (!report?.decisions.length) return "";
  const left = report.decisions.filter((d) => d.left).length;
  return `<details><summary>Month ${Math.ceil(report.day / 30)} · ${report.decisions.length - left} stayed · ${left} moved out</summary>${report.decisions.map((d) => `<small>${roomTitle(o, d.index)} · ${d.name} · ${d.left ? "Moved out" : "Stayed"}</small>`).join("")}</details>`;
}
function homePanel(o) {
  floor = Math.min(floor, o.units.length - 1);
  const u = o.units[floor],
    d = demand(state, o, u),
    { filled, total, income } = occupancy(o);
  const connected = !o.zoned || accessRoute(network(state.objects), o);
  if (o.units.every((unit) => unit.unlisted))
    return panel(
      `<b>${label(o)}</b> · ${o.units.length} ready${connected ? "" : "<small>Connect a street to the highway</small>"}`,
      [
        [
          "Set rent",
          () =>
            rentForm(o, u, (rent) => {
              for (const unit of o.units) setRent(unit, rent);
              save(state);
              refresh();
            }),
        ],
        ["More", () => propertyMenu(o)],
        ["Close", close],
      ],
    );
  const options = o.units
    .map(
      (unit, i) =>
        '<option value="' +
        i +
        '" ' +
        (floor === i ? "selected" : "") +
        ">" +
        roomTitle(o, i) +
        " · " +
        (unit.occupied
          ? "Leased"
          : unit.expected
            ? "Arriving"
            : unit.unlisted
              ? "Set rent"
              : "Vacant") +
        "</option>",
    )
    .join("");
  const status = u.unlisted
    ? "Set rent"
    : u.occupied
      ? '<meter max="100" value="' +
        d.score +
        '"></meter> ' +
        d.score +
        "% happy"
      : gauge(d.chance);
  const html = `<b>${label(o)}</b><strong>₹${income}/mo</strong>
 <div class="summary">${filled}/${total} leased <progress value="${filled}" max="${total}"></progress> ${o.floors} ${o.floors === 1 ? "floor" : "floors"}</div>
 ${total > 1 ? `<select id="room" aria-label="Choose rental">${options}</select>` : ""}
 <div>₹${u.rent}/mo · ${connected ? status : "Connect to highway"}</div>
 <small>${o.rich ? "Guarded · Quiet · " : ""}${24 + u.quality * 6} m² · ${["", "Bath", "Bath + kitchen", "Bath + kitchen + AC"][u.quality]} · ${Math.round(u.cond)}% condition</small>
 ${o.rentNotice && !u.unlisted ? `<div>Notice · ₹${raisedRent(u, o.rentNotice.amount)} next month</div>` : ""}
 ${state.day < u.listAfter ? "<small>Reopens tomorrow</small>" : ""}
 ${renewalSummary(o)}`;
  panel(html, [
    [
      u.unlisted ? "Set rent" : "Rent",
      () =>
        rentForm(
          o,
          u,
          (rent) => {
            setRent(u, rent);
            save(state);
            hud();
            refresh();
          },
          true,
        ),
    ],
    [
      o.rentNotice ? "Edit notice" : "Announce",
      () => announcement(o, u),
      !o.rentNotice &&
        o.units.every((unit) => unit.unlisted || unit.rent >= 5000),
    ],
    ["Improve", () => improve(o, u)],
    ...(u.family ? [[u.family[0].name, () => profile(u.family[0])]] : []),
    ["More", () => propertyMenu(o)],
    ["Close", close],
  ]);
  if ($("room"))
    $("room").onchange = (e) => {
      floor = Number(e.target.value);
      refresh();
    };
}
function improve(o, u) {
  const cost = o.roomsPerFloor === 5 ? 12000 : 6000,
    repair = Math.ceil((100 - u.cond) * 8);
  const pay = (n, fn) => () => {
    if (spend(n)) {
      fn();
      changed();
    }
  };
  panel(
    "<b data-submenu>" +
      roomTitle(o, floor) +
      "</b> · Level " +
      u.quality +
      "<div>Building upkeep ₹" +
      upkeep(o) +
      "/mo</div>",
    [
      ["Repair ₹" + repair, pay(repair, () => (u.cond = 100)), !repair],
      ["Upgrade room ₹3000", pay(3000, () => u.quality++), u.quality >= 3],
      [
        "Add floor · " + (o.roomsPerFloor || 1) + " more · ₹" + cost,
        pay(cost, () => {
          floor = o.units.length;
          addFloor(o, u.rent);
          if (o.zoned)
            for (const unit of o.units.slice(floor)) unit.unlisted = true;
        }),
        o.floors >= 12,
      ],
      ["Back", refresh],
    ],
  );
}
function propertyMenu(o) {
  panel("<b data-submenu>" + label(o) + "</b>", [
    ...(refundable(state) === o ? undoOptions() : []),
    ...(o.units?.length > 1
      ? [
          [
            "Set all vacant rents",
            () =>
              rentForm(o, o.units[floor], (rent) => {
                o.units
                  .filter((u) => !u.occupied)
                  .forEach((u) => setRent(u, rent));
                save(state);
                refresh();
              }),
          ],
        ]
      : []),
    [
      "Move",
      () => {
        sel = null;
        build = {
          original: o,
          type: o.type,
          a: o.a,
          len: o.len,
          surface: o.surface,
          roomsPerFloor: o.roomsPerFloor,
        };
        mark.visible = false;
        bar();
        refresh();
      },
    ],
    [
      "Remove",
      () =>
        panel("<b data-submenu>Remove</b> " + label(o) + " without refund?", [
          [
            "Confirm",
            () => {
              state.objects.splice(state.objects.indexOf(o), 1);
              close();
              changed();
            },
          ],
          ["Cancel", refresh],
        ]),
    ],
    ["Back", refresh],
  ]);
}
const frame = new THREE.Group();
scene.add(frame);
const timber = new THREE.MeshLambertMaterial({ color: 0xb9783e });
const beam = new THREE.BoxGeometry();
for (const side of [-2, 2]) {
  for (const z of [-2, 2]) {
    const post = new THREE.Mesh(beam, timber);
    post.position.set(side, 0.5, z);
    post.scale.set(0.16, 1, 0.16);
    frame.add(post);
  }
  for (const y of [0.5, 1]) {
    const bar = new THREE.Mesh(beam, timber);
    bar.position.set(side, y, 0);
    bar.scale.set(0.16, 0.055, 4.2);
    const other = bar.clone();
    other.rotation.y = Math.PI / 2;
    other.position.set(0, y, side);
    frame.add(bar, other);
  }
}
const planLayer = new THREE.Group();
scene.add(planLayer);
const ghostGeo = new THREE.BoxGeometry();
const ghostMat = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0.62,
  depthTest: false,
});
function preview(x, z, w, d, a, valid = true) {
  const m = new THREE.Mesh(ghostGeo, ghostMat);
  ghostMat.color.set(valid ? 0x43ddff : 0xff6052);
  m.position.set(x, height(x, z) + 0.28, z);
  m.rotation.y = a;
  m.scale.set(w, 0.1, d);
  m.renderOrder = 4;
  planLayer.add(m);
}
function zonePanel() {
  const { from, to } = build;
  const plots = to ? zonePlots(from, to, fits) : [];
  drawZones(state, plots);
  planLayer.clear();
  if (from && !to) preview(...from, 0.6, 0.6, 0);
  const cost = price(build) * plots.length;
  const title = !from
    ? "Tap first corner"
    : !to
      ? "Tap opposite corner"
      : plots.length
        ? plots.length +
          (plots.length === 1 ? " lot · " : " lots · ") +
          cash(cost)
        : "Need clear land · 5 × 5 m per lot";
  panel(
    `<b>${label(build)}</b> · ${title}${build.rich ? "<small>Private security · Quiet interiors</small>" : ""}`,
    [
      [
        "Zone",
        () => {
          if (!plots.length || !spend(cost)) return;
          (state.zones ??= []).push({
            kind: build.roomsPerFloor ? "apartment" : "house",
            rich: build.rich,
            unlock: build.unlock,
            special: build.special,
            plots,
          });
          close();
          hud();
          save(state);
        },
        !plots.length || cost > state.money,
      ],
      ...(from
        ? [
            [
              "Reset",
              () => {
                delete build.from;
                delete build.to;
                refresh();
              },
            ],
          ]
        : []),
      ["Done", close],
    ],
  );
}
function roadPanel() {
  const points = build.points,
    segments = street(points, !build.straight).map((r) => ({
      ...r,
      surface: build.surface,
    }));
  const ok = segments.length && segments.every(fits);
  const cost = segments.reduce((n, r) => n + price(r), 0);
  const length = segments.reduce((n, r) => n + r.len, 0);
  planLayer.clear();
  for (const r of segments) preview(r.x, r.z, r.len + 0.05, 3.32, r.a, ok);
  if (points.length === 1) preview(points[0].x, points[0].z, 1, 1, 0);
  panel(
    `<b>${label(build)}</b> · ${!points.length ? "Tap start" : !length ? "Tap along route" : length.toFixed(1) + " m · " + cash(cost) + (ok ? "" : " · Blocked")}`,
    [
      [
        "Build",
        () => {
          if (!ok || !spend(cost)) return;
          for (const r of segments)
            state.objects.push({
              ...make("road", r.x, r.z, r.a, r.len),
              surface: r.surface,
            });
          build.points = [points.at(-1)];
          changed();
        },
        !ok || cost > state.money,
      ],
      [
        build.straight ? "Straight" : "Curved",
        () => {
          build.straight = !build.straight;
          refresh();
        },
      ],
      [
        "Undo point",
        () => {
          points.pop();
          refresh();
        },
        !points.length,
      ],
      ["Done", close],
    ],
  );
}
function milestones() {
  close();
  panel(
    "<b>Population · " +
      residents.length +
      "</b>" +
      unlocks
        .map(
          (item) =>
            `<div class="ledger">${state.peak >= item.unlock ? "✓" : "◇"} ${item.unlock.toLocaleString()} <b>${item.special}</b></div>`,
        )
        .join(""),
    [["Close", close]],
  );
}
function refresh() {
  if (build && !build.original) {
    if (build.type === "flat") return zonePanel();
    if (build.type === "road") return roadPanel();
  }
  if (build) {
    const it = ITEMS[build.type],
      move = build.original;
    if (build.x === undefined)
      return panel(
        it.line && !move
          ? build.from
            ? "Tap where it ends."
            : "Tap where it starts."
          : `Tap land to ${move ? "move" : "place"} ${label(build)} ${move ? "" : "₹" + price(build)}`,
        [...undoOptions(), ["Done", close]],
      );
    const ok = fits(build),
      cost = move ? 0 : price(build);
    const layout = [...state.objects.filter((o) => o !== move), build];
    const access =
      ok && build.type === "parking" && !driveway(layout, build, 0);
    const home = build.type === state.request?.type && requester(state)?.home;
    const guidance = home
      ? nearby(home, build)
        ? "♥ Within reach"
        : "Outside request area"
      : "Good spot";
    const warning = access || blocked(layout);
    showMark(build, ok ? (warning ? 0xf2b84b : 0x3ddc84) : 0xe5484d);
    return panel(
      `${label(build)} · ₹${cost} · ${!ok ? "Outside owned land or obstructed" : access ? "No driveway to town. Place a road beside the bays." : warning ? "Warning — blocked entrance" : guidance}`,
      [
        [
          move ? "Move here" : "Build",
          () => {
            if (!ok) return;
            if (move) {
              for (const p of people(state))
                if (p.dest === move.id) {
                  if (!p.path?.length)
                    Object.assign(p, facility(build).entrance);
                  delete p.dest;
                }
              Object.assign(move, { x: build.x, z: build.z, a: build.a });
              close();
              changed();
              return;
            }
            if (!spend(cost)) return;
            const o = make(build.type, build.x, build.z, build.a, build.len);
            if (build.surface) o.surface = build.surface;
            if (build.unlock)
              Object.assign(o, {
                unlock: build.unlock,
                level: build.level,
                special: build.special,
              });
            o.newUntil = state.day * 24 + Math.floor(state.clock) + 6;
            state.objects.push(o);
            rememberBuild(state, o);
            wishRing.visible = false;
            if (it.line) build.from = build.end;
            delete build.x;
            mark.visible = false;
            changed();
          },
          !ok,
        ],
        ...(it.line && !move
          ? []
          : [
              [
                "Turn",
                () => {
                  build.a += Math.PI / 12;
                  refresh();
                },
              ],
            ]),
        ["Done", close],
      ],
    );
  }
  if (!sel) return;
  showMark(sel, 0xf2b84b);
  const o = sel,
    it = ITEMS[o.type],
    f = facility(o);
  let html = `<b>${label(o)}</b> · ₹${upkeep(o)}/mo`;
  const actions = [];
  const pay = (cost, fn) => () => {
    if (spend(cost)) {
      fn();
      changed();
    }
  };
  if (o.units) return homePanel(o);
  if (!o.fixed) {
    const repair = Math.ceil(((100 - o.cond) * price(o)) / 300),
      cost = Math.ceil(price(o) * 0.5);
    html += ` · Level ${o.level} · ${Math.round(o.cond)}% condition`;
    if (f.capacity) html += " · Capacity " + f.capacity;
    if (o.cars) {
      const statuses = o.cars.map((id) => state.vehicles[id]?.status);
      html +=
        " · " +
        statuses.filter((t) => t === "Parked").length +
        " parked · " +
        statuses.length +
        " reserved";
      if (statuses.includes("Blocked"))
        html += " · Driveway blocked. Connect the lot to a road.";
      const trips = statuses.filter((t) => t === "Leaving" || t === "Arriving");
      if (trips.length) html += " · " + trips.join(", ");
    }
    if (o.type === "store")
      html +=
        " · Sales ₹" +
        (o.sales || 0) +
        " · Open 09–13 · " +
        people(state).filter((p) => p.dest === o.id && p.activity === "Queuing")
          .length +
        " waiting";
    actions.push(
      ["Repair ₹" + repair, pay(repair, () => (o.cond = 100)), !repair],
      ["Upgrade ₹" + cost, pay(cost, () => o.level++), o.level >= 3],
    );
  }
  if (!o.fixed) actions.push(["More", () => propertyMenu(o)]);
  const visitors = residents.filter(
    (p) => p.dest === o.id && !["Home", "Sheltering"].includes(p.activity),
  );
  if (o.lastVisit)
    html +=
      "<p>" +
      o.visits +
      (o.visits === 1 ? " visit · Day " : " visits · Day ") +
      o.lastVisit.day +
      " · " +
      o.lastVisit.name +
      " · " +
      o.lastVisit.action +
      "</p>";
  for (const p of visitors)
    if (!o.units?.some((u) => u.family?.includes(p)))
      actions.push([p.name + " · " + doing(p), () => profile(p)]);
  actions.push(["Close", close]);
  panel(html, actions);
}
const groups = [
  [
    "Zones",
    "▦",
    [
      ["flat"],
      ["flat", { roomsPerFloor: 5 }],
      ["flat", { rich: true }],
      ["flat", { rich: true, roomsPerFloor: 5 }],
    ],
  ],
  [
    "Roads",
    "⇄",
    [
      ["road", { surface: "asphalt" }],
      ["road", { surface: "sand" }],
      ["road", { surface: "gravel" }],
      ["path"],
      ["parking"],
      ["gate"],
    ],
  ],
  ["Services", "◆", [["store"], ["security"], ["lamp"]]],
  ["Outdoors", "♣", [["park"], ["tree"], ["bench"], ["fence"]]],
];
function bar() {
  $("bar").replaceChildren();
  for (const [name, icon, items] of groups) {
    const b = document.createElement("button");
    b.innerHTML = "<span>" + icon + "</span>" + name;
    b.className = build?.group === name ? "on" : "";
    b.onclick = () => {
      close();
      const extra = unlocks
        .filter(
          (u) => state.peak >= u.unlock && items.some(([t]) => t === u.type),
        )
        .map((u) => [u.type, u]);
      const options = [...items, ...extra].map(([type, props]) => {
        const spec = { type, ...props };
        return [
          label(spec) +
            " · ₹" +
            price(spec) +
            (ITEMS[type].line
              ? "/2 m"
              : props?.roomsPerFloor
                ? props.unlock
                  ? " · 50 rooms"
                  : " · 10 rooms"
                : ""),
          () => {
            build = { ...spec, group: name, a: 0, points: [] };
            bar();
            refresh();
          },
        ];
      });
      panel("<b>" + name + "</b>", [...options, ["Close", close]]);
    };
    $("bar").append(b);
  }
}
$("speed").onclick = (e) => {
  speed = { 1: 3, 3: 0, 0: 1 }[speed];
  e.target.textContent = speed ? speed + "×" : "Paused";
};
$("menu").onclick = () => {
  close();
  panel("Your neighborhood saves automatically.", [
    ...undoOptions(),
    ["Save", () => note(save(state) ? "Saved" : "This browser blocked saving")],
    [
      "Load",
      () => {
        const s = load();
        if (s) {
          state = s;
          close();
          centerTown();
          resize();
          draw();
          hud();
        } else note("No saved game");
      },
    ],
    [
      "Graphics · " + state.graphics,
      () => {
        state.graphics = { high: "medium", medium: "low", low: "high" }[
          state.graphics
        ];
        resize();
        save(state);
        $("menu").click();
      },
    ],
    [
      "Debug " + (debug ? "on" : "off"),
      () => {
        debug = !debug;
        close();
      },
    ],
    [
      "New game",
      () =>
        panel("Erase this neighborhood?", [
          [
            "Yes, erase",
            () => {
              state = newTown();
              centerTown();
              resize();
              close();
              changed();
            },
          ],
          ["Keep it", close],
        ]),
    ],
    ["Close", close],
  ]);
};
const ray = new THREE.Raycaster(),
  ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function tap(x, y) {
  ray.setFromCamera(
    new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
    cam,
  );
  if (!build) {
    const hit = ray
      .intersectObjects(
        actors.children.filter((m) => m.visible),
        true,
      )
      .find(({ object }) => {
        for (let n = object; n; n = n.parent) if (!n.visible) return false;
        return true;
      });
    if (hit) {
      let m = hit.object;
      while (m.parent !== actors) m = m.parent;
      return profile(m.userData.p);
    }
  }
  const hits = ray.intersectObjects(world.children, true);
  if (!build && hits.length) {
    let m = hits[0].object;
    while (m.parent !== world) m = m.parent;
    close();
    floor = 0;
    sel = state.objects[world.children.indexOf(m)];
    return refresh();
  }
  const p = ray.intersectObject(land)[0]?.point;
  if (!build || !p) return close();
  if (!build.original && build.type === "flat") {
    if (!build.from) build.from = [p.x, p.z];
    else build.to = [p.x, p.z];
    return refresh();
  }
  if (!build.original && build.type === "road") {
    const q = snap(state.objects, { x: p.x, z: p.z }),
      last = build.points.at(-1);
    if (!last || Math.hypot(q.x - last.x, q.z - last.z) > 1)
      build.points.push(q);
    return refresh();
  }
  if (build.type === "gate") {
    const roads = state.objects.filter((r) => r.type === "road" && !r.highway);
    const q = snap(roads, p);
    Object.assign(build, { x: q.x, z: q.z });
    const road = roads.find((r) => contains(r, q, 0.1));
    if (road) build.a = road.a + Math.PI / 2;
    return refresh();
  }
  if (build.original || !ITEMS[build.type].line) {
    build.x = p.x;
    build.z = p.z;
    return refresh();
  }
  let pt = [p.x, p.z];
  for (const o of state.objects)
    if (o.len)
      for (const s of [-0.5, 0.5]) {
        const e = [
          o.x + Math.cos(o.a) * o.len * s,
          o.z - Math.sin(o.a) * o.len * s,
        ];
        if (Math.hypot(e[0] - p.x, e[1] - p.z) < 1.5) pt = e;
      }
  if (!build.from) {
    build.from = pt;
    return refresh();
  }
  const [ax, az] = build.from,
    len = Math.hypot(pt[0] - ax, pt[1] - az);
  if (len < 1) return;
  Object.assign(build, {
    x: (ax + pt[0]) / 2,
    z: (az + pt[1]) / 2,
    a: Math.atan2(az - pt[1], pt[0] - ax),
    len,
    end: pt,
  });
  refresh();
}
let yaw = 0.32,
  pitch = 0.84;
const zoom = (f) => {
  cam.zoom = THREE.MathUtils.clamp(cam.zoom * f, 0.25, 4);
  cam.updateProjectionMatrix();
};
const pts = new Map();
let moved = 0,
  multi = false;
const el = renderer.domElement;
el.onpointerdown = (e) => {
  el.setPointerCapture(e.pointerId);
  if (!pts.size) {
    moved = 0;
    multi = false;
  }
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size > 1) multi = true;
};
el.onpointermove = (e) => {
  const old = pts.get(e.pointerId);
  if (!old) return;
  const two = () => {
    const [a, b] = [...pts.values()];
    return [
      Math.hypot(a[0] - b[0], a[1] - b[1]),
      Math.atan2(b[1] - a[1], b[0] - a[0]),
    ];
  };
  const before = pts.size === 2 && two(),
    dx = e.clientX - old[0],
    dy = e.clientY - old[1];
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  moved += Math.abs(dx) + Math.abs(dy);
  if (before) {
    const now = two();
    yaw += Math.atan2(
      Math.sin(now[1] - before[1]),
      Math.cos(now[1] - before[1]),
    );
    return zoom(now[0] / before[0]);
  }
  if (multi) return;
  const k = 32 / cam.zoom / innerHeight,
    c = Math.cos(yaw),
    n = Math.sin(yaw),
    f = (dy * k) / Math.sin(pitch);
  target.x = THREE.MathUtils.clamp(target.x - c * dx * k - n * f, -55, 55);
  target.z = THREE.MathUtils.clamp(target.z + n * dx * k - c * f, -55, 55);
};
el.onpointerup = (e) => {
  pts.delete(e.pointerId);
  if (!pts.size && !multi && moved < 10) tap(e.clientX, e.clientY);
};
el.onpointercancel = (e) => pts.delete(e.pointerId);
el.onwheel = (e) => zoom(e.deltaY < 0 ? 1.1 : 0.9);
addEventListener("resize", resize);
const day = new THREE.Color(0xb9d8d6),
  night = new THREE.Color(0x24324f);
scene.background = new THREE.Color();
const rainGeo = new THREE.BufferGeometry();
const drops = Float32Array.from(
  { length: 1800 },
  () => Math.random() * 42 - 21,
);
rainGeo.setAttribute("position", new THREE.BufferAttribute(drops, 3));
const rain = new THREE.Points(
  rainGeo,
  new THREE.PointsMaterial({ color: 0xbde6ff, size: 0.065 }),
);
scene.add(rain);
const through = highwayTraffic(scene);
const van = new THREE.Group();
car(van, 0, 0, 0xe49736, 0);
scene.add(van);
const speech = document.createElement("div");
speech.className = "speech";
document.body.append(speech);
const projected = new THREE.Vector3();
function showSpeech() {
  const chat = state.chat,
    age = chat ? state.day * 24 + state.clock - chat.start : Infinity;
  speech.hidden = true;
  if (age >= 2.35 || age < 0) return;
  const p = byId.get(age < 1.16 ? chat.speaker : chat.listener);
  const m = figures.get(p);
  if (!m?.visible || p.activity !== "Talking") return;
  projected.copy(m.position);
  projected.y += 1.5;
  projected.project(cam);
  if (Math.abs(projected.x) > 0.96 || Math.abs(projected.y) > 0.8) return;
  speech.hidden = false;
  const text =
    p.name.split(" ")[0] + " · " + (age < 1.16 ? chat.question : chat.reply);
  if (speech.textContent !== text) speech.textContent = text;
  speech.style.left =
    Math.max(
      105,
      Math.min(innerWidth - 105, ((projected.x + 1) * innerWidth) / 2),
    ) + "px";
  speech.style.top = ((1 - projected.y) * innerHeight) / 2 + "px";
}
const actors = new THREE.Group(),
  figures = new Map();
scene.add(actors);
const boundary = new THREE.LineLoop(
  new THREE.BufferGeometry(),
  new THREE.LineDashedMaterial({
    color: 0xffefad,
    dashSize: 0.7,
    gapSize: 0.45,
  }),
);
scene.add(boundary);
function outline() {
  boundary.geometry.dispose();
  boundary.geometry = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 256 }, (_, i) => {
      const a = (i * Math.PI) / 128,
        r = Math.min(edge(a), state.radius),
        x = r * Math.cos(a),
        z = r * Math.sin(a);
      return new THREE.Vector3(x, height(x, z) + 0.15, z);
    }),
  );
  boundary.computeLineDistances();
}
$("population").onclick = milestones;
$("manage").onclick = () => overview();

$("status").onclick = () => overview();
function landShop() {
  close();
  panel(
    "Owned radius · " +
      state.radius +
      " m. Zoom out to see the dashed boundary.",
    [
      [
        "Expand 12 m · ₹4000",
        () => {
          if (spend(4000)) {
            state.radius += 12;
            close();
            changed();
          }
        },
        state.radius >= 70,
      ],
      ["Close", close],
    ],
  );
}
function daily() {
  state.clock = 0;
  const msg = tick(state);
  if (sel?.units && (state.day - 1) % 30 === 0) refresh();
  if (msg) note(msg);
  sync();
  save(state);
}
function hour() {
  applications(state);
  routines(state);
  active = activePeople(state);
  hud();
  if (
    sel &&
    !$("rent") &&
    !$("panel").querySelector("[data-submenu], details[open]") &&
    document.activeElement?.id !== "room"
  )
    refresh();
  else if (screen) screen();
}
addEventListener("keydown", (e) => {
  if (debug && e.key === "d") {
    daily();
    hour();
  }
});
addEventListener("pagehide", () => save(state));
let last = performance.now();
routines(state);
renderer.setAnimationLoop((now) => {
  if (document.hidden) {
    last = now;
    return;
  }
  if (state.graphics === "low" && now - last < 32) return;
  const dt = Math.min(0.2, (now - last) / 1000);
  last = now;
  const h = Math.floor(state.clock);
  if (!state.community || state.objects.some((o) => o.units))
    state.clock += dt * speed * 0.4;
  if (h !== Math.floor(state.clock)) accrue(state);
  if (state.clock >= 24) daily();
  if (h !== Math.floor(state.clock)) hour();
  const clock = state.clock;
  rain.visible = state.weather === "Rain";
  if (rain.visible) {
    rain.position.set(target.x, 0, target.z);
    for (let i = 1; i < rainGeo.drawRange.count * 3; i += 3) {
      drops[i] -= dt * speed * 12;
      if (drops[i] < -2) drops[i] = 18;
    }
    rainGeo.attributes.position.needsUpdate = true;
  }
  const completed = growZones(state, dt * speed);
  const zone = state.zones?.[0];
  frame.visible = !!zone;
  if (zone) {
    const [x, z] = zone.plots[0];
    frame.position.set(x, height(x, z), z);
    frame.scale.y =
      0.2 + ((zone.time || 0) / 4) * (zone.kind === "apartment" ? 4 : 2.2);
  }
  if (completed) {
    settle(state);
    draw();
    hud();
    save(state);
    note(label(completed) + " ready · Set rent");
    if (build?.type === "flat") refresh();
  }
  const message = shuttle(state, dt * speed);
  if (message) {
    note(message);
    sync();
    hud();
    save(state);
    if (
      sel?.units &&
      !$("rent") &&
      !$("panel").querySelector("[data-submenu], details[open]") &&
      document.activeElement?.id !== "room"
    )
      refresh();
  }
  through(
    state.objects.find((o) => o.highway),
    dt * speed,
  );
  van.visible = !!state.shuttle?.path;
  if (van.visible) {
    const { time, path, length } = state.shuttle;
    const { x, z, angle } = atDistance(
      path,
      length * Math.min(1, time / 3, (8 - time) / 4),
    );
    van.position.set(x, height(x, z) + 0.16, z);
    van.rotation.y = angle + Math.PI * Math.min(1, Math.max(0, time - 3));
    van.scale.setScalar(0.79);
  }
  const list =
    follow && !active.includes(follow) ? [...active, follow] : active;
  const activeSet = new Set(list);
  let arrived = false;
  for (const [p, m] of figures)
    if (byId.get(p.id) !== p || !activeSet.has(p)) {
      actors.remove(m);
      figures.delete(p);
      if (p === follow) close();
    }
  for (const p of list) {
    let m = figures.get(p);
    if (!m) {
      m = person(p.id);
      actors.add(m);
      m.userData.p = p;
      figures.set(p, m);
    }
    const walking = p.path?.length;
    walk(
      p,
      dt *
        speed *
        (p.plan === "Jogging"
          ? 4.1
          : p.trait === "Active"
            ? 3.3
            : p.trait === "Quiet"
              ? 2.4
              : 2.9),
    );
    if (walking && !p.path.length) arrived = true;
    // Ease the final few steps from the entrance to the interaction point.
    const gap = Math.hypot(m.position.x - p.x, m.position.z - p.z);
    const stepping =
      m.userData.placed && gap > 0.04 && gap < 7 && !p.path?.length;
    const moving = p.path?.length || stepping;
    const fraction = stepping ? Math.min(1, (dt * speed * 3) / gap) : 1;
    const x = m.position.x + (p.x - m.position.x) * fraction,
      z = m.position.z + (p.z - m.position.z) * fraction;
    m.userData.placed = true;
    const facing = Math.atan2(p.x - m.position.x, p.z - m.position.z);

    const property = properties.get(p.dest),
      b = property?.o;
    const seated = p.seat;
    m.visible = !["Home", "Sheltering"].includes(p.activity);
    m.position.set(x, height(x, z) + 0.15, z);
    if (!p.path?.length && b && !b.len && contains(b, m.position))
      m.position.y = property.base + (seated ? 0.12 : 0.1);
    m.rotation.y = stepping ? facing : moving ? p.angle : b?.a || 0;
    if (!moving && b && !b.len && !p.partner && b.type !== "bench") {
      const point = b.type === "parking" ? state.vehicles?.[p.id]?.bay : b;
      if (point) m.rotation.y = Math.atan2(point.x - p.x, point.z - p.z);
    }
    if (p.meeting && p.seat && b?.type !== "bench") m.position.y -= 0.13;
    p.raining = state.weather === "Rain";
    gesture(m, p, byId.get(p.partner), clock * 2.5, moving);
    if (p === follow) {
      target.x = x;
      target.z = z;
      $("panel").firstChild.textContent = p.name + " · " + doing(p);
    }
  }
  if (arrived) {
    resolveVisits(state);
    if (previousThanks !== (state.favours || 0)) hud();
    if (
      sel &&
      !$("rent") &&
      !$("panel").querySelector("[data-submenu], details[open]") &&
      document.activeElement?.id !== "room"
    )
      refresh();
    else if (screen) screen();
  }
  for (const g of world.children) {
    const far =
      Math.hypot(g.position.x - target.x, g.position.z - target.z) > 25 ||
      cam.zoom < 0.65 ||
      state.graphics === "low";
    if (far !== g.userData.far) {
      g.userData.far = far;
      g.traverse((m) => {
        if (m.isMesh && !m.userData.own)
          m.visible =
            !far ||
            (!m.userData.small && Math.max(...m.scale.toArray()) > 0.65);
      });
    }
  }
  $("debug").textContent = debug
    ? `Day ${state.day} · ${residents.length} residents · ${renderer.info.render.calls} draws · D skips day`
    : "";
  const light = THREE.MathUtils.clamp(
    Math.sin(((clock - 6) / 24) * Math.PI * 2) * 1.8 + 0.3,
    0,
    1,
  );
  scene.background.lerpColors(night, day, light);
  hemi.intensity = 0.6 + light;
  sun.intensity = 0.2 + light * (state.weather === "Clear" ? 1.8 : 0.6);
  for (const m of glowMats()) m.emissiveIntensity = (1 - light) * 0.9;
  cam.position.set(
    target.x + 250 * Math.sin(yaw) * Math.cos(pitch),
    250 * Math.sin(pitch),
    target.z + 250 * Math.cos(yaw) * Math.cos(pitch),
  );
  cam.lookAt(target);
  sun.position.set(target.x - 12, 24, target.z + 14);
  sun.target.position.copy(target);
  traffic(dt * speed);
  trimFoliage();
  renderer.render(scene, cam);
  showSpeech();
});
resize();
function centerTown() {
  const anchor =
    state.objects.find((o) => o.units) ||
    state.objects.find((o) => !o.fixed && !o.feeder);
  if (anchor) target.set(anchor.x, 0, anchor.z);
  else target.set(10, 0, (state.objects.find((o) => o.highway)?.z ?? -40) + 6);
  cam.zoom = anchor ? 1 : 0.74;
  cam.updateProjectionMatrix();
}
centerTown();
draw();
hud();
bar();
if (state.community && !homes(state).length) note("Roads → Zones → Set rent");
for (const [t, fn] of [
  ["+", () => zoom(1.3)],
  ["−", () => zoom(1 / 1.3)],
  ["⟲", () => (yaw -= Math.PI / 4)],
  ["⟳", () => (yaw += Math.PI / 4)],
  ["Tilt", () => (pitch = pitch > 1 ? 0.35 : pitch + 0.27)],
]) {
  const b = document.createElement("button");
  b.textContent = t;
  b.onclick = fn;
  $("view").append(b);
}

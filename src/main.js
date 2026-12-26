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
import { zonePlots, zoneSpec, growZones, zoneMarks, drawZones } from "./zones.js";
import { batch, gesture } from "./models.js";
import {
  people,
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
  apartments,
  addFloor,
  occupancy,
  applications,
  accrue,
  setRent,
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
  !inside(LAKES, x, z, 1) && !(Math.abs(z - 2.5) < 3 && x > -11);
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
let residents = [],
  byId,
  properties;
function sync() {
  residents = people(state);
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
    const ground = height(c.x, c.z) + 0.12;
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
  $("manage").textContent =
    "Town · " + homes(state).filter(({ u }) => u.occupied).length + " leased";
  $("money").textContent = "₹" + state.money.toLocaleString("en-IN");
  $("date").textContent =
    `Month ${Math.ceil(state.day / 30)}, day ${((state.day - 1) % 30) + 1}`;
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
  !state.objects.some(
    (o) =>
      o !== b.original &&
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
              ? occupancy(o).filled + "/" + o.units.length + " leased"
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
    }</p><p>Household · ${family.u.family.map((q) => q.name).join(", ")}<br>Satisfaction ${demand(state, family.o, family.u).score}% · Social mood ${p.mood}<br>Relationships · ${friends.join(", ") || "No contacts yet"}</p>`,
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
function rentForm(o, u, apply) {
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
      ["Set rent", () => apply(Number($("rent").value))],
      ["Cancel", refresh],
    ],
  );
  const control = $("rent");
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
function homePanel(o) {
  floor = Math.min(floor, o.units.length - 1);
  const u = o.units[floor],
    d = demand(state, o, u),
    { filled, total, income } = occupancy(o);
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
        (unit.occupied ? "Leased" : unit.expected ? "Arriving" : "Vacant") +
        "</option>",
    )
    .join("");
  const status = u.occupied
    ? '<meter max="100" value="' + d.score + '"></meter> ' + d.score + "% happy"
    : gauge(d.chance);
  const html = `<b>${label(o)}</b><strong>₹${income}/mo</strong>
 <div class="summary">${filled}/${total} leased <progress value="${filled}" max="${total}"></progress> ${o.floors} floors</div>
 <select id="room" aria-label="Choose rental">${options}</select>
 <div>₹${u.rent}/mo · ${status}</div>
 <small>${24 + u.quality * 6} m² · ${["", "Bath", "Bath + kitchen", "Bath + kitchen + AC"][u.quality]} · ${Math.round(u.cond)}% condition</small>`;
  panel(html, [
    [
      "Rent",
      () =>
        rentForm(o, u, (rent) => {
          setRent(u, rent);
          save(state);
          hud();
          refresh();
        }),
    ],
    ["Improve", () => improve(o, u)],
    ...(u.family ? [[u.family[0].name, () => profile(u.family[0])]] : []),
    ["More", () => propertyMenu(o)],
    ["Close", close],
  ]);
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
function refresh() {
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
            if (build.roomsPerFloor === 5) apartments(o, build.rent);
            if (o.units) {
              o.units[0].rent = build.rent;
              o.style = build.style || 0;
              note("Listed · ₹" + build.rent + " per room");
            }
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
        ...(!move && build.type === "flat"
          ? [
              [
                "Rent ₹" + build.rent,
                () =>
                  rentForm(
                    build,
                    { rent: build.rent, cond: 100, quality: 1 },
                    (rent) => {
                      build.rent = rent;
                      refresh();
                    },
                  ),
              ],
            ]
          : []),
        ...(!move && build.type === "flat" && !build.roomsPerFloor
          ? [
              [
                build.style ? "Bay house" : "Classic house",
                () => {
                  build.style = build.style ? 0 : 1;
                  refresh();
                },
              ],
            ]
          : []),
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
  ["Homes", "⌂", [["flat"], ["flat", { roomsPerFloor: 5 }]]],
  [
    "Roads",
    "⇄",
    [
      ["road", { surface: "asphalt" }],
      ["road", { surface: "sand" }],
      ["road", { surface: "gravel" }],
      ["path"],
      ["parking"],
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
      const options = items.map(([type, props]) => {
        const spec = { type, ...props };
        return [
          label(spec) +
            " · ₹" +
            price(spec) +
            (ITEMS[type].line
              ? "/2 m"
              : props?.roomsPerFloor
                ? " · 10 rooms"
                : ""),
          () => {
            build = { ...spec, group: name, a: 0, rent: 900 };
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
let yaw = 0.8,
  pitch = 0.62;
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
  if (msg) note(msg);
  sync();
  save(state);
}
function hour() {
  applications(state);
  routines(state);
  hud();
  if (
    sel &&
    !$("rent") &&
    !$("panel").querySelector("[data-submenu]") &&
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
  const message = shuttle(state, dt * speed);
  if (message) {
    note(message);
    sync();
    hud();
    save(state);
    if (sel?.units && $("room") && document.activeElement?.id !== "room")
      refresh();
  }
  van.visible = !!state.shuttle;
  if (van.visible) {
    const t = state.shuttle.time;
    const x =
      t < 3
        ? 4 + 14 * (1 - t / 3) ** 2
        : t < 4
          ? 4
          : 4 + 14 * Math.min(1, (t - 4) / 4) ** 2;
    const z = 2.5 - Math.cos(Math.min(1, Math.max(0, t - 3)) * Math.PI) * 0.52;
    van.position.set(x, height(x, z) + 0.13, z);
    van.rotation.y = -Math.PI / 2 + Math.min(1, Math.max(0, t - 3)) * Math.PI;
  }
  const list = residents;
  let arrived = false;
  for (const [p, m] of figures)
    if (byId.get(p.id) !== p) {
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
      !$("panel").querySelector("[data-submenu]") &&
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
    ? `Day ${state.day} · ${list.length} residents · ${renderer.info.render.calls} draws · D skips day`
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
draw();
hud();
bar();
if (state.community && !homes(state).length)
  note("Choose Homes, then tap the land to welcome your first family.");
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

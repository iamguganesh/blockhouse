import {
  people,
  homes,
  facility,
  settle,
  routines,
  walk,
  event,
  blocked,
  contains,
} from "./life.js";
import { person } from "./models.js";
import * as THREE from "three";
import { ITEMS, price, height, edge, box2, LAKES, WOODS } from "./config.js";
import { model, glowMats, car } from "./models.js";
import { make, fresh, load, save, demand, tick, arrivals } from "./sim.js";
const $ = (id) => document.getElementById(id);
let state = load() || fresh(),
  speed = 1,
  sel = null,
  build = null;
const renderer = new THREE.WebGLRenderer({ antialias: true });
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
const movers = [];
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
function draw() {
  outline();
  world.traverse((m) => m.userData.own && m.geometry.dispose());
  world.clear();
  for (const o of state.objects) world.add(model(o));
}
function resize() {
  sun.castShadow = state.graphics === "high";

  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      state.graphics === "high" ? 2 : state.graphics === "medium" ? 1.4 : 1,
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
function hud() {
  $("status").textContent =
    String(Math.floor(state.clock)).padStart(2, "0") +
    ":00 · " +
    state.weather +
    " " +
    event(state);
  $("manage").textContent =
    "Manage · " + alerts().reduce((a, t) => a + parseInt(t), 0);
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
function overview(up = false) {
  close();
  screen = () => overview(up);
  const actions = state.objects
    .filter((o) => !o.fixed)
    .map((o, i) => [
      `${ITEMS[o.type].name} #${i + 1} · ${o.units ? o.floors + " floors" : up ? "Lv " + o.level : Math.round(o.cond) + "%"}`,
      () => focus(o),
    ]);
  if (!up)
    for (const p of people(state))
      actions.push([p.name + " · " + p.activity, () => profile(p)]);
  panel(
    up
      ? "<b>Upgrades</b> · Choose a property"
      : "<b>Manage</b> · " + alerts().join(" · "),
    [...actions, ["Close", close]],
  );
}
function alerts() {
  const h = homes(state);
  return [
    h.filter(({ u }) => !u.occupied).length + " vacant",
    state.objects.filter((o) => facility(o).condition < 60).length + " repairs",
    h.filter(({ u }) => u.occupied && !u.parking).length + " need parking",
    h.filter(({ u, o }) => u.occupied && demand(state, o, u).score < 60)
      .length + " complaints",
  ];
}
function profile(p) {
  close();
  screen = () => (people(state).includes(p) ? profile(p) : close());
  const family = homes(state).find(({ u }) => u.family?.includes(p));
  const friends = people(state)
    .filter((q) => q.id in p.relations)
    .map((q) => q.name + " " + p.relations[q.id]);
  panel(
    `<b>${p.name}</b> · ${p.trait} · ${p.activity}<p>Household · ${family.u.family.map((q) => q.name).join(", ")}<br>Satisfaction ${demand(state, family.o, family.u).score}% · Social mood ${p.mood}<br>Relationships · ${friends.join(", ") || "No contacts yet"}</p>`,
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
      p.path?.length ||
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
          : `Tap land to ${move ? "move" : "place"} ${it.name} ${move ? "" : "₹" + it.cost}`,
        [["Done", close]],
      );
    const ok = fits(build),
      cost = move ? 0 : price(build);
    const warning = blocked([
      ...state.objects.filter((o) => o !== move),
      build,
    ]);
    showMark(build, ok ? (warning ? 0xf2b84b : 0x3ddc84) : 0xe5484d);
    return panel(
      `${it.name} · ₹${cost} · ${!ok ? "Outside owned land or obstructed" : warning ? "Warning — blocked entrance" : "Good spot"}`,
      [
        [
          move ? "Move here" : "Build",
          () => {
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
            if (o.units) o.style = build.style || 0;
            state.objects.push(o);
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
  let html = `<b>${it.name}</b> · ₹${o.fixed ? 0 : Math.round(it.upkeep * (o.len ? o.len / 2 : 1))}/month`;
  const actions = [];
  const pay = (cost, fn) => () => {
    if (spend(cost)) {
      fn();
      changed();
    }
  };
  if (o.units) {
    floor = Math.min(floor, o.floors - 1);
    const u = o.units[floor],
      d = demand(state, o, u);
    html += `<p>Floor ${floor + 1} · ${u.occupied ? "Rented" : "Vacant"} · ${24 + 6 * u.quality} m² · ${["", "Bath", "Bath, kitchen", "Bath, kitchen, AC"][u.quality]}<br>Rent ₹${u.rent} · Income ₹${u.occupied ? u.rent : 0}/month · ${u.occupied ? "Satisfaction" : "Demand"} ${d.score}% · Condition ${Math.round(u.cond)}%<br>${d.why.join(" · ")}</p>`;
    o.units.forEach((_, i) =>
      actions.push([
        i === floor ? "✓ Floor " + (i + 1) : "Floor " + (i + 1),
        () => {
          floor = i;
          refresh();
        },
      ]),
    );
    for (const p of u.family || [])
      actions.push([p.name + " · " + p.activity, () => profile(p)]);
    for (const n of [-50, 50])
      actions.push([
        n < 0 ? "Rent −50" : "Rent +50",
        () => {
          u.rent = Math.max(100, u.rent + n);
          save(state);
          refresh();
        },
      ]);
    const repair = Math.ceil((100 - u.cond) * 8);
    actions.push(
      ["Repair ₹" + repair, pay(repair, () => (u.cond = 100)), !repair],
      ["Upgrade ₹3000", pay(3000, () => u.quality++), u.quality >= 3],
      [
        "Add floor ₹6000",
        pay(6000, () => {
          floor = o.floors++;
          o.units.push({ rent: 900, quality: 1, cond: 100, occupied: false });
        }),
        o.floors >= 4,
      ],
    );
  } else if (!o.fixed) {
    const repair = Math.ceil(((100 - o.cond) * price(o)) / 300),
      cost = Math.ceil(price(o) * 0.5);
    html += ` · Level ${o.level} · ${Math.round(o.cond)}% condition · Higher levels slow wear`;
    if (f.capacity) html += " · Capacity " + f.capacity;
    if (o.cars) html += " · " + o.cars.length + " parked";
    if (o.type === "store")
      html +=
        " · Open 09–13 · " +
        people(state).filter((p) => p.dest === o.id && p.activity === "Queuing")
          .length +
        " waiting";
    actions.push(
      ["Repair ₹" + repair, pay(repair, () => (o.cond = 100)), !repair],
      ["Upgrade ₹" + cost, pay(cost, () => o.level++), o.level >= 3],
    );
  }
  if (!o.fixed)
    actions.push(
      [
        "Move",
        () => {
          sel = null;
          build = { original: o, type: o.type, a: o.a, len: o.len };
          mark.visible = false;
          bar();
          refresh();
        },
      ],
      [
        "Remove",
        () =>
          panel("Remove " + it.name + " without refund?", [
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
    );
  actions.push(["Close", close]);
  panel(html, actions);
}
function bar() {
  $("bar").innerHTML = "";
  for (const [type, i] of Object.entries(ITEMS)) {
    const b = document.createElement("button");
    b.textContent =
      {
        flat: "⌂",
        road: "═",
        path: "┄",
        parking: "Ⓟ",
        park: "⚘",
        store: "▤",
        lamp: "☀",
        tree: "♣",
        bench: "▥",
        fence: "╫",
      }[type] +
      " " +
      i.name;
    b.className = build?.type === type ? "on" : "";
    b.onclick = () => {
      close();
      build = { type, a: 0 };
      bar();
      refresh();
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
              state = fresh();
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
    const hit = ray.intersectObjects(actors.children, true)[0];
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
$("upgrade").onclick = () => overview(true);
$("status").onclick = () => overview();
$("expand").onclick = () => {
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
};
function daily() {
  state.clock = 0;
  const msg = tick(state);
  if (msg) note(msg);
  draw();
  save(state);
}
function hour() {
  routines(state);
  hud();
  if (sel) refresh();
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
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const h = Math.floor(state.clock);
  state.clock += dt * speed * 0.4;
  if (state.clock >= 24) daily();
  if (h !== Math.floor(state.clock)) hour();
  const clock = state.clock;
  rain.visible = state.weather === "Rain";
  if (rain.visible) {
    rain.position.set(target.x, 0, target.z);
    for (let i = 1; i < drops.length; i += 3) {
      drops[i] -= dt * speed * 12;
      if (drops[i] < -2) drops[i] = 18;
    }
    rainGeo.attributes.position.needsUpdate = true;
  }
  const list = people(state);
  for (const [p, m] of figures)
    if (!list.includes(p)) {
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
    walk(
      p,
      dt *
        speed *
        (p.trait === "Active" ? 3.3 : p.trait === "Quiet" ? 2.4 : 2.9),
    );
    const moving = p.path?.length;
    const b = state.objects.find((o) => o.id === p.dest);
    const seated = p.activity === "Sitting";
    m.visible = !["Home", "Sheltering"].includes(p.activity);
    m.position.set(p.x, height(p.x, p.z) + 0.15, p.z);
    if (!moving && b && !b.len && contains(b, p))
      m.position.y =
        world.children[state.objects.indexOf(b)].children[0].position.y +
        (seated ? 0.12 : 0.1);
    m.rotation.y = moving ? p.angle : b?.a || 0;
    if (!moving && b?.type === "park") {
      m.rotation.y += p.x < b.x ? 1.57 : -1.57;
      if (["Party", "Festival"].includes(p.activity))
        m.position.y += Math.abs(Math.sin(state.clock * 10 + p.id)) * 0.26;
    }
    m.rotation.z =
      p.activity === "Arguing" ? Math.sin(state.clock * 22) * 0.2 : 0;
    m.children[5].rotation.x = [
      "Talking",
      "Sharing food",
      "Arguing",
      "Festival",
      "Party",
    ].includes(p.activity)
      ? -1.3 + Math.sin(state.clock * 15 + p.id) * 0.6
      : 0;
    for (let i = 0; i < 2; i++)
      m.children[i].rotation.x = seated
        ? -1.3
        : moving
          ? Math.sin(now * 0.014 * speed + i * Math.PI) * 0.6
          : 0;
    if (p === follow) {
      target.x = p.x;
      target.z = p.z;
      $("panel").firstChild.textContent = p.name + " · " + p.activity;
    }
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
          m.visible = !far || Math.max(...m.scale.toArray()) > 0.65;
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
  if (arrivals.length) {
    const v = new THREE.Group();
    car(
      v,
      0,
      0,
      [0xc4553d, 0x3f6f9c, 0xf2b84b][movers.length % 3],
      -Math.PI / 2,
    );
    v.position.set(72, 0, 2);
    scene.add(v);
    movers.push({ v, to: Math.max(-7, arrivals.shift()), wait: 4 });
    note("A new family is driving in from town");
  }
  for (const m of [...movers]) {
    const p = m.v.position;
    if (p.x > m.to) p.x = Math.max(m.to, p.x - dt * 14 * Math.max(speed, 0.0));
    else if (speed) m.wait -= dt;
    p.y = height(p.x, p.z) + 0.1;
    if (m.wait < 0) {
      scene.remove(m.v);
      movers.splice(movers.indexOf(m), 1);
    }
  }
  renderer.render(scene, cam);
});
resize();
draw();
hud();
bar();
for (const [t, fn] of [
  ["⟲", () => (yaw -= Math.PI / 4)],
  ["⟳", () => (yaw += Math.PI / 4)],
  ["Tilt", () => (pitch = pitch > 1 ? 0.35 : pitch + 0.27)],
]) {
  const b = document.createElement("button");
  b.textContent = t;
  b.onclick = fn;
  $("view").append(b);
}

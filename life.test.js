import { forecast } from "./src/climate.js";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "./fixture.js";
import { normalize, make, tick, load, save } from "./src/sim.js";
import {
  settle,
  people,
  routines,
  walk,
  route,
  contains,
  facility,
  blocked,
} from "./src/life.js";
test("v3 save survives upgrade and reload", () => {
  const old = { v: 3, day: 10, money: 1000, objects: [make("flat", 0, 0)] };
  old.objects[0].units[0].occupied = true;
  const data = new Map([["blockhouse-v3", JSON.stringify(old)]]);
  global.localStorage = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
  };
  const s = load();
  assert.equal(s.radius, 70);
  assert.equal(s.v, 4);
  s.graphics = "medium";
  assert.ok(save(s));
  assert.deepEqual(load(), s);
});
test("a shared residential driveway releases its bay when a household moves", () => {
  const home = {...make("flat", 0, 0), lotW: 5, lotD: 5, roomsPerFloor: 5};
  home.units = [{occupied:true}, {occupied:true}];
  const s = normalize({ objects: [home] });
  const [first, next] = home.units;
  assert.deepEqual(home.cars, [first.family[0].id]);
  first.occupied = false;
  settle(s);
  assert.deepEqual(home.cars, [next.family[0].id]);
  next.occupied = false;
  settle(s);
  assert.deepEqual(home.cars, []);
});
test("paths avoid buildings and detect obstructed doors", () => {
  const f = make("flat", 0, 0);
  const path = route([f], { x: -4, z: 0 }, { x: 4, z: 0 });
  assert.ok(path.length > 16);
  assert.ok(path.every((p) => !contains(f, p)));
  const { x, z } = facility(f).entrance;
  assert.ok(blocked([f, make("tree", x, z)]));
});
test("shoppers queue and return when the store closes", () => {
  const s = fresh(),
    f = s.objects[0];
  f.units[0].occupied = true;
  s.objects.push(make("store", 6, -3));
  settle(s);
  s.clock = 9;
  routines(s);
  for (const p of people(s)) walk(p, 100);
  s.clock++;
  routines(s);
  assert.deepEqual(
    people(s).map((p) => p.activity),
    ["Shopping", "Queuing"],
  );
  s.clock = 13;
  routines(s);
  assert.ok(people(s).every((p) => p.dest === f.id));
});
test("social encounters happen once an hour and weather sends people home", () => {
  const s = fresh();
  routines(s);
  for (const p of people(s)) walk(p, 100);
  s.clock++;
  routines(s);
  const [p, q] = people(s);
  assert.ok(p.relations[q.id]);
  const mood = p.mood;
  routines(s);
  assert.equal(p.mood, mood);
  s.weather = "Rain";
  s.clock++;
  routines(s);
  for (const p of people(s)) walk(p, 100);
  s.clock++;
  routines(s);
  assert.equal(p.activity, "Sheltering");
});

import { assignCars, drive } from "./src/traffic.js";
test("arrivals park in rotated bays, resume after saving and commute back", () => {
  const s = fresh(),
    lot = make("parking", 7, -3, Math.PI / 2);
  s.objects.push(lot);
  settle(s);
  assignCars(s);
  const id = lot.cars[0];
  for (let i = 0; i < 25; i++) drive(s, 0.1);
  assert.equal(s.vehicles[id].status, "Arriving");
  const restored = JSON.parse(JSON.stringify(s));
  assignCars(restored);
  assert.deepEqual(restored.vehicles, s.vehicles);
  for (const [hour, status] of [
    [18, "Parked"],
    [8, "Away"],
    [15, "Parked"],
  ]) {
    restored.clock = hour;
    for (let i = 0; i < 500; i++) drive(restored, 0.1);
    const c = restored.vehicles[id];
    assert.equal(c.status, status);
    if (status === "Parked")
      assert.deepEqual({ x: c.x, z: c.z }, facility(lot).points[0]);
  }
});
test("a blocked driveway cannot claim a parked car", () => {
  const s = fresh(),
    lot = make("parking", 6, -3);
  s.objects.push(lot, make("fence", 5, -0.1), make("fence", 5, -5.9));
  settle(s);
  assignCars(s);
  assert.equal(s.vehicles[lot.cars[0]].status, "Blocked");
});
test("purchases are counted once and queues advance", () => {
  const s = fresh(),
    store = make("store", 6, -3);
  s.objects.push(store);
  settle(s);
  s.clock = 9;
  routines(s);
  for (const p of people(s)) walk(p, 100);
  s.clock++;
  routines(s);
  routines(s);
  assert.equal(store.sales, 8);
  s.clock++;
  routines(s);
  assert.equal(store.sales, 16);
  assert.equal(people(s)[1].activity, "Shopping");
});

import { model, batch, person, gesture } from "./src/models.js";
test("batched properties retain all parts and cut static mesh count", () => {
  const s = fresh();
  s.objects[0].style = 0;
  let before = 0,
    after = 0,
    instances = 0;
  for (const o of [...s.objects, make("store", 0, 6), make("parking", 6, -2)]) {
    const g = model(o);
    g.traverse((n) => {
      if (n.isMesh) before++;
    });
    batch(g).traverse((n) => {
      if (n.isMesh) {
        after++;
        instances += n.count || 1;
      }
    });
  }
  assert.equal(before, instances);
  assert.ok(after < before / 2);
});
test("sharing food uses a single plate and rain gear is only visible during wet walks", () => {
  const [a, b] = people(fresh());
  const first = person(a.id),
    second = person(b.id);
  a.activity = b.activity = "Sharing food";
  gesture(first, a, b, 1, false);
  gesture(second, b, a, 1, false);
  assert.equal(first.children[7].visible, true);
  assert.equal(second.children[7].visible, false);
  assert.equal(first.children[8].visible, false);
  a.raining = true;
  gesture(first, a, b, 1, true);
  assert.equal(first.children[8].visible, true);
  assert.equal(first.children[7].visible, false);
});
test("a full month includes shopping, gatherings, disagreements and shelter", () => {
  const s = fresh();
  s.objects.push(make("store", 0, 7), make("parking", 6, -2));
  s.objects.forEach((o, i) => (o.id = "month" + i));
  settle(s);
  const seen = new Set();
  for (let day = 1; day <= 30; day++) {
    assignCars(s);
    for (let hour = 0; hour < 24; hour++) {
      s.clock = hour;
      s.weather = forecast(s.day, hour);
      routines(s);
      for (const p of people(s)) {
        seen.add(p.activity);
        walk(p, 7);
      }
      for (let frame = 0; frame < 25; frame++) drive(s, 0.1);
    }
    tick(s);
  }
  assert.ok(!seen.has("Festival"), "no festival without a permit");
  for (const activity of [
    "Shopping",
    "Sheltering",
    "Party",
    "Sharing food",
    "Talking",
    "Arguing",
  ])
    assert.ok(seen.has(activity), activity);
  assert.ok(Number.isFinite(s.money));
});

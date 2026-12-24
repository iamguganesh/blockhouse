import test from "node:test";
import assert from "node:assert/strict";
import { fresh, normalize, make, tick, load, save } from "./src/sim.js";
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
test("one car per household, capped by lot capacity", () => {
  const lot = make("parking", 0, 0),
    flats = Array.from({ length: 5 }, (_, i) => make("flat", i, 5));
  for (const f of flats) f.units[0].occupied = true;
  const s = normalize({ objects: [lot, ...flats] });
  assert.equal(lot.cars.length, 4);
  lot.level++;
  settle(s);
  assert.equal(lot.cars.length, 5);
  flats[0].units[0].occupied = false;
  settle(s);
  assert.equal(lot.cars.length, 4);
  tick(s);
  assert.ok(lot.cond < 100);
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

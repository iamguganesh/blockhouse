import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  normalize,
  make,
  apartments,
  addFloor,
  demand,
  setRent,
  occupancy,
  applications,
  accrue,
  tick,
} from "./src/sim.js";
import { settle } from "./src/life.js";
import { shuttle } from "./src/community.js";
import { price, upkeep } from "./src/config.js";
import { model } from "./src/models.js";
test("one family leases one room and extending the building preserves it", () => {
  const s = fresh(),
    a = apartments(make("flat", 0, -4));
  s.objects.push(a);
  settle(s);
  applications(s, () => 0);
  shuttle(s, 3);
  assert.deepEqual(occupancy(a), { filled: 1, total: 10, income: 900 });
  assert.equal(a.units.filter((u) => u.expected).length, 9);
  const name = a.units[0].family[0].name;
  while (addFloor(a, 1200)) {}
  const loaded = normalize(JSON.parse(JSON.stringify(s))).objects[1];
  assert.equal(loaded.floors, 12);
  assert.equal(loaded.units.length, 60);
  assert.equal(loaded.units[0].family[0].name, name);
  assert.equal(loaded.units[59].rent, 1200);
  assert.ok(model(loaded).children.length);
});
test("rent, shops and safety change applications before the shuttle comes", () => {
  const s = fresh(),
    o = make("flat", 0, -4),
    u = o.units[0];
  s.objects.push(o);
  settle(s);
  const chance = () => demand(s, o, u).chance,
    base = chance();
  s.objects.push(make("store", 6, -5), make("security", -4, -4));
  settle(s);
  assert.ok(chance() > base);
  setRent(u, 3000);
  assert.ok(chance() < 0.002);
  applications(s, () => 0.01);
  assert.ok(!u.expected);
  setRent(u, 150);
  s.clock += 2;
  applications(s, () => 0.8);
  assert.ok(u.expected);
  setRent(u, 4000);
  shuttle(s, 5);
  assert.ok(!u.occupied);
});
test("partial month at a discount can lose money after upkeep", () => {
  const s = fresh(),
    o = make("flat", 0, -4),
    u = o.units[0];
  s.objects.push(o);
  u.occupied = true;
  settle(s);
  s.day = 30;
  setRent(u, 100);
  for (let i = 0; i < 360; i++) accrue(s);
  const before = s.money;
  tick(s);
  assert.equal(s.money, before + 50 - upkeep(o));
});
test("sand, gravel and asphalt trade build cost for upkeep", () => {
  const roads = ["sand", "gravel", "asphalt"].map((surface) => ({
    ...make("road", 0, 0, 0, 10),
    surface,
  }));
  assert.deepEqual(roads.map(price), [225, 400, 600]);
  assert.deepEqual(roads.map(upkeep), [25, 20, 15]);
  roads.forEach((o) => assert.ok(model(o).children.length));
});

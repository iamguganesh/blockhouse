import test from "node:test";
import assert from "node:assert/strict";
import { ITEMS } from "./src/config.js";
import { fresh } from "./fixture.js";
import { make } from "./src/sim.js";
import { people, walk, routines, resolveVisits, settle } from "./src/life.js";
test("residents use every build category and remember individual places", () => {
  const s = fresh();
  const lot = make("parking", 6, -2);
  const extra = make("flat", -6, 8);
  extra.units[0].occupied = true;
  s.objects.push(
    lot,
    extra,
    make("path", 4, 5, 0, 7),
    make("road", 12, 6, Math.PI / 2, 7),
    make("lamp", 2, 7),
    make("tree", 3, 8),
    make("bench", 4, 8),
    make("fence", -2, 5),
    make("store", 8, 8),
    make("security", -4, -10),
    make("gate", 7, 2.5),
  );
  s.objects.forEach((b, i) => (b.id = "spot" + i));
  settle(s);
  s.vehicles = { 2: { status: "Parked", bay: { x: 4.3, z: -2 } } };
  const seen = new Set();
  for (let d = 1; d <= 10; d++) {
    s.day = d;
    for (let h = 0; h < 24; h++) {
      s.clock = h;
      routines(s);
      for (const p of people(s)) walk(p, 9);
      resolveVisits(s);
      for (const p of people(s)) seen.add(p.activity);
    }
  }
  assert.deepEqual(
    new Set(s.objects.filter((o) => o.visits).map((o) => o.type)),
    new Set(Object.keys(ITEMS)),
  );
  assert.ok(seen.has("Reading in the shade"));
  assert.ok(seen.has("Reading under a lamp"));
  assert.ok(seen.has("Polishing the car"));
  assert.ok([...seen].some((action) => action.startsWith("Visiting")));
  assert.equal(
    new Set(people(s).map((p) => JSON.stringify(p.history))).size,
    3,
  );
  assert.ok(people(s).every((p) => p.history.length <= 6));
});
test("a fence can be repaired from behind when a house blocks the front", () => {
  const s = fresh();
  const fence = make("fence", 0, 5);
  Object.assign(fence, { newUntil: 50, cond: 65 });
  s.objects.push(fence, make("flat", 0, 8));
  settle(s);
  s.clock = 12;
  routines(s);
  const worker = people(s).find((p) => p.dest === fence.id);
  assert.ok(worker);
  assert.equal(fence.cond, 65);
  walk(worker, 100);
  resolveVisits(s);
  assert.ok(worker.z < 5);
  assert.equal(fence.cond, 67);
  resolveVisits(s);
  assert.equal(fence.cond, 67);
  assert.equal(fence.visits, 1);
});

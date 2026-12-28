import test from "node:test";
import assert from "node:assert/strict";
import { createCity, make, normalize } from "./src/sim.js";
import { settle } from "./src/life.js";
import {
  schedule,
  serviceStep,
  recyclerFor,
  invalidateRoutes,
} from "./src/dispatch.js";
import {
  serveBurials,
  waiting,
  wallCount,
  plotCount,
  inUse,
} from "./src/capacity.js";
import { landfillLimit, neighbourhoodDay } from "./src/utilities.js";
import { batch, model } from "./src/models.js";
function setup() {
  const s = createCity(),
    r = make("recycling", -12, -5),
    l = make("landfill", 11, 16);
  s.peak = 7500;
  s.clock = 7;
  s.objects.push(
    make("road", -7, 0, 0, 18),
    make("road", 2, 6, Math.PI / 2, 12),
    make("road", 8, 12, 0, 12),
    r,
    l,
  );
  settle(s);
  l.stored = landfillLimit(l);
  l.emptying = true;
  settle(s);
  schedule(s);
  return { s, r, l };
}
test("a real transfer reserves waste until the truck gets home, including after reload", () => {
  const { s, l, r } = setup();
  assert.equal(recyclerFor(s, l), r);
  assert.equal(s.trips[0].transfer, l.id);
  for (let i = 0; i < 400 && !s.trips[0]?.returning; i++) serviceStep(s, 0.1);
  assert.ok(s.trips[0]?.returning);
  assert.equal(l.stored, landfillLimit(l));
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  for (let i = 0; i < 400 && copy.trips.length; i++) serviceStep(copy, 0.1);
  const a = copy.objects.find((o) => o.id === l.id),
    b = copy.objects.find((o) => o.id === r.id);
  assert.ok(b.recovered > 0);
  assert.equal(a.stored + b.recovered, landfillLimit(l));
  assert.ok(b.used <= b.capacity);
});
test("broken route cannot erase waste", () => {
  const { s, l } = setup();
  s.objects = s.objects.filter((o) => o.type !== "road");
  invalidateRoutes(s);
  assert.ok(!recyclerFor(s, l));
  assert.equal(s.trips.length, 0);
  assert.equal(l.stored, landfillLimit(l));
});
test("full graveyard queues deaths and the memorial wall keeps the names", () => {
  const s = createCity(),
    g = make("graveyard", 0, 0),
    h = make("flat", 6, 0);
  s.objects.push(g, h);
  s.peak = 7500;
  s.day = 31;
  g.memorials = Array.from({ length: 30 }, (_, i) => ({
    name: "Resident " + i,
    day: 1,
  }));
  h.units[0].occupied = true;
  settle(s);
  const [elder, child] = h.units[0].family;
  elder.age = 85;
  neighbourhoodDay(s, () => 0);
  assert.equal(waiting(s), 1);
  assert.equal(plotCount(g), 30);
  assert.ok(inUse(s, g));
  g.wall = true;
  s.objects.push(make("road", 3, 4, 0, 18));
  settle(s);
  invalidateRoutes(s);
  serveBurials(s);
  assert.equal(waiting(s), 1);
  schedule(s);
  serviceStep(s, 30);
  assert.equal(waiting(s), 0);
  assert.equal(wallCount(g), 30);
  assert.equal(g.wallNames[0].name, "Resident 0");
  assert.equal(child.memorial, g.id);
  s.localQueue = 200;
  serveBurials(s);
  serveBurials(s);
  assert.equal(wallCount(g), 120);
  assert.equal(plotCount(g), 30);
  assert.equal(waiting(s), 81);
  g.level++;
  serveBurials(s);
  assert.ok(waiting(s) < 81);
});
test("site occupancy changes the number of visible instances", () => {
  for (const type of ["graveyard", "landfill"]) {
    const obj = batch(model(make(type, 0, 0)));
    const m = obj.children[0].children.find((b) => b.userData.load);
    assert.equal(m.count, 0);
    obj.userData.updateLoad(0.5);
    assert.equal(m.count, m.instanceMatrix.count / 2);
  }
});
test("an empty landfill reopens automatically and recycling frees only the delivered weight", () => {
  const { s, l, r } = setup();
  l.stored = 65;
  for (let i = 0; i < 600 && s.trips.length; i++) serviceStep(s, 0.1);
  assert.equal(l.stored, 0);
  assert.equal(l.emptying, false);
  assert.ok(l.capacity > 0);
  assert.equal(r.recovered, 65);
});

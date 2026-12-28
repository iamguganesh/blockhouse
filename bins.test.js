import test from "node:test";
import assert from "node:assert/strict";
import { make, createCity } from "./src/sim.js";
import {
  settle,
  routines,
  walk,
  resolveVisits,
  toss,
  binLimit,
} from "./src/life.js";
import {
  model,
  person,
  gesture,
  serviceVehicle,
  loadSack,
} from "./src/models.js";
import { schedule, serviceStep } from "./src/dispatch.js";
import { inUse } from "./src/capacity.js";
test("A pedestrian walks to a street bin, throws once, then a truck removes the waste and unloads", () => {
  const s = createCity(),
    h = make("flat", 9, 5, Math.PI),
    bin = make("bin", 1, 2.12, Math.PI),
    base = make("landfill", -10, 5, Math.PI);
  s.objects.push(make("road", 0, 0, 0, 32), h, bin, base);
  s.peak = 500;
  s.weather = "Clear";
  s.clock = 16;
  s.day = 5;
  const u = h.units[0];
  u.occupied = true;
  settle(s);
  const p = u.family[0];
  u.family = [p];
  p.age = 40;
  delete p.chosen;
  delete p.until;
  delete p.path;
  delete p.job;
  routines(s);
  assert.equal(p.dest, bin.id, p.plan);
  assert.ok(p.path.length);
  walk(p, 50);
  resolveVisits(s);
  assert.equal(p.activity, "Using street bin");
  assert.ok(model(bin).children.length);
  assert.equal(toss(s, p, bin, 0.7), false);
  const m = person(p.id, p.age);
  gesture(m, p, null, 0, false);
  assert.ok(m.userData.wrapper.visible);
  assert.equal(toss(s, p, bin, 0.7), true);
  assert.equal(toss(s, p, bin, 2), false);
  assert.equal(bin.waste, 1);
  assert.ok(inUse(s, bin));
  h.population = 0;
  schedule(s);
  const t = s.trips[0];
  assert.equal(t.to, bin.id);
  for (let i = 0; i < 200 && !t.wait; i++) serviceStep(s, 0.1);
  assert.ok(t.wait);
  const truck = serviceVehicle("waste");
  loadSack(truck, bin, t);
  assert.ok(truck.userData.sack.visible);
  serviceStep(s, 35);
  assert.equal(bin.waste, 0);
  assert.equal(base.stored, 1);
  assert.equal(inUse(s, bin), false);
  bin.waste = binLimit(bin);
  p.activity = "Using street bin";
  s.day++;
  assert.equal(toss(s, p, bin, 2), false);
});

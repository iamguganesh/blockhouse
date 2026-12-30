import test from "node:test";
import assert from "node:assert/strict";
import { requirement, stages, nextStage } from "./src/progression.js";
import {
  baseStatus,
  schedule,
  serviceStep,
  tripStatus,
} from "./src/dispatch.js";
import { make, fresh, normalize } from "./src/sim.js";
import { settle } from "./src/life.js";
test("starter zoning stays open while density and services require population", () => {
  for (const type of ["flat", "road", "water", "solar"])
    assert.equal(requirement({ type }), 0);
  assert.equal(requirement({ type: "store", commercial: true }), 0);
  assert.equal(requirement({ type: "store" }), 0);
  assert.equal(requirement({ type: "flat", roomsPerFloor: 5 }), 250);
  assert.equal(
    requirement({ type: "flat", roomsPerFloor: 5, rich: true }),
    1000,
  );
  assert.equal(
    requirement({ type: "flat", roomsPerFloor: 5, unlock: 5000 }),
    5000,
  );
  assert.ok(requirement({ type: "rail" }) > requirement({ type: "metro" }));
  assert.match(nextStage(stages, 2).special, /Worthy Village.*waste/);
  assert.equal(nextStage(stages, 100000), null);
});
test("no waste before first truck unlock, collection persists after population drops", () => {
  const s = fresh(),
    home = make("flat", 0, -5);
  home.units[0].occupied = true;
  s.objects.push(home);
  settle(s);
  s.clock = 7;
  s.peak = 499;
  schedule(s);
  assert.ok(!home.waste);
  s.peak = 500;
  schedule(s);
  assert.ok(home.waste > 0);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(copy.peak, 500);
});
test("fleet reports route failures, identifies the depot vehicle and tracks return cargo", () => {
  for (const type of ["landfill", "recycling"]) {
    const s = fresh(),
      base = make(type, -10, -5),
      home = make("flat", 4, -5);
    home.units[0].occupied = true;
    s.objects.push(base, home);
    settle(s);
    s.clock = 7;
    schedule(s);
    assert.equal(baseStatus(s, base), "No road to bins");
    const copy = normalize(JSON.parse(JSON.stringify(s)));
    copy.objects.push(make("road", 0, 0, 0, 32));
    settle(copy);
    schedule(copy);
    const t = copy.trips[0];
    assert.ok(
      tripStatus(copy, t).startsWith(
        type === "landfill" ? "Garbage truck" : "Recycling truck",
      ),
    );
    for (let i = 0; i < 300 && !t.returning; i++) serviceStep(copy, 0.1);
    assert.match(tripStatus(copy, t), /Returning · [1-9]\d* kg/);
    serviceStep(copy, 30);
    assert.equal(copy.trips.length, 0);
  }
});

import { unlocks } from "./src/config.js";
import { distribute } from "./src/utilities.js";
import { assess } from "./src/wellbeing.js";
import { advance } from "./src/progression.js";

test("early permits survive population loss without issuing rank bonuses", () => {
  const s = fresh();
  assert.equal(requirement({ type: "toll" }), 100);
  assert.equal(requirement({ type: "school" }), 150);
  assert.equal(advance(s, 100).bonus, 0);
  advance(s, 42);
  assert.equal(s.peak, 100);
  for (const [type, at] of [["hall",350],["purifier",1250]]) {
    assert.equal(requirement(unlocks.find(o => o.type === type)), at);
  }
});

test("community halls serve the city once while air filters stay local", () => {
  const s = fresh(), home = make("flat", 0, 0);
  const place = (type, x) => ({...make(type,x,0), cond:100});
  s.objects = [home, place("factory",20)];
  distribute(s);
  assess(s);
  const initial = home.satisfaction, air = home.environment.air;
  assert.ok(air > 0);
  const hall = place("hall",76), filter = place("purifier",-22);
  s.objects.push(hall, filter, place("hall",8), place("purifier",15));
  distribute(s);
  assess(s);
  assert.equal(hall.coveredHomes,1);
  assert.equal(filter.coveredHomes,1);
  assert.equal(home.environment.air, Math.round(air/2));
  assert.equal(home.satisfaction, initial + 8 + Math.floor(air/2));
  s.objects.splice(-2);
  distribute(s);
  assert.equal(home.hall,true);
  hall.cond = 0;
  filter.x = -23;
  distribute(s);
  assess(s);
  assert.equal(home.satisfaction, initial);
  assert.equal(filter.coveredHomes,0);
});

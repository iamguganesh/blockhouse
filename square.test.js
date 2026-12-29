import test from "node:test";
import assert from "node:assert/strict";
import { dayGoals, progress, claim } from "./src/goals.js";

test("Clocktower Square requires three clear days and a single grant claim", () => {
  const road = { type: "road", cond: 100, load: 50 };
  const s = { day: 1, peak: 500, satisfaction: 70, money: 0,
    objects: [road, { units: [{}], population: 500 }] };
  dayGoals(s);
  dayGoals(s);
  assert.equal(s.squareDays, 1);
  road.load = 101;
  s.day++;
  dayGoals(s);
  assert.equal(s.squareDays, 0);
  road.load = 100;
  for (s.day = 3; s.day <= 5; s.day++) dayGoals(s);
  progress(s, [], true);
  assert.equal(claim(s, "square"), 2500);
  const restored = JSON.parse(JSON.stringify(s));
  assert.ok(restored.awards.square.paid);
  assert.equal(claim(restored, "square"), 0);
});

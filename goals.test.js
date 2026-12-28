import test from "node:test";
import assert from "node:assert/strict";
import { fresh, normalize, make } from "./src/sim.js";
import { progress, claim, dayGoals } from "./src/goals.js";

test("a grant requires completion and pays only once across reloads", () => {
  const s = fresh();
  assert.equal(claim(s, "link"), 0);
  assert.equal(claim(s, "typo"), 0);
  assert.equal(progress(s, [], false)[0].earned, false);
  progress(s, [], true);
  const loaded = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(claim(loaded, "link"), 600);
  assert.equal(loaded.money, s.money + 600);
  const restored = normalize(JSON.parse(JSON.stringify(loaded)));
  assert.equal(claim(restored, "link"), 0);
  assert.ok(progress(restored, [], false)[0].paid);
});
test("streaks count distinct consecutive days, reset on shortage, and require residents", () => {
  const s = fresh(),
    home = make("flat", 0, 0);
  s.objects.push(home);
  dayGoals(s);
  assert.equal(s.servedDays, 0);
  home.population = 50;
  home.environment = { air: 0 };
  home.supplies = {
    solar: { need: 200, received: 200 },
    water: { need: 6000, received: 6000 },
  };
  for (s.day = 2; s.day <= 3; s.day++) {
    dayGoals(s);
    dayGoals(s);
  }
  assert.equal(s.servedDays, 2);
  home.supplies.solar.received = 198;
  dayGoals(s);
  assert.equal(s.servedDays, 0);
  assert.equal(s.cleanDays, 3);
  s.day += 2;
  home.environment.air = 2;
  home.supplies.solar.received = 200;
  dayGoals(s);
  assert.equal(s.servedDays, 1);
  assert.equal(s.cleanDays, 0);
});
test("progress uses actual use and employment and respects peak unlocks", () => {
  const s = fresh();
  s.peak = 500;
  s.objects.push({ ...make("park", 0, 0), visits: 5 });
  s.lines = [{ trips: 10 }];
  s.statements = [{ net: 1 }, { net: -1 }, { net: 500 }];
  const residents = Array.from({ length: 4 }, () => ({ job: "shop" }));
  progress(s, residents, false);
  assert.ok(s.awards.park && s.awards.jobs);
  assert.ok(!s.awards.rides);
  s.peak = 4000;
  progress(s, residents, false);
  assert.ok(s.awards.rides);
  assert.ok(!s.awards.profit);
  s.statements.unshift({ net: 5 });
  progress(s, residents, false);
  assert.ok(s.awards.profit);
});

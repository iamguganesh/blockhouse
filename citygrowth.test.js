import test from "node:test";
import assert from "node:assert/strict";
import {
  createCity,
  normalize,
  make,
  applications,
  addFloor,
  tick,
} from "./src/sim.js";
import { settle } from "./src/life.js";
import { advance, requirement, stages, tierAt } from "./src/progression.js";
import { assess } from "./src/wellbeing.js";
import { zoneDemand } from "./src/zone.js";
import {
  weekly,
  week,
  develop,
  taxes,
  economyTick,
  emergencyLoan,
} from "./src/economy.js";
test("population jumps pay every new tier once even across a reload and a decline", () => {
  const s = createCity(),
    before = s.money;
  assert.equal(stages.length, 11);
  assert.equal(advance(s, 4500).bonus, 74000);
  assert.equal(s.money, before + 74000);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  advance(copy, 0);
  assert.equal(advance(copy, 4500).bonus, 0);
  assert.equal(tierAt(copy.peak).name, "Boom Town");
  assert.equal(advance(copy, 7500).bonus, 55000);
  for (const type of [
    "clinic",
    "firehouse",
    "security",
    "school",
    "recycling",
    "wide",
    "tunnel",
  ])
    assert.ok(requirement({ type }) > 0);
});
function district() {
  const s = createCity(),
    r = make("road", 0, -16, -Math.PI / 2, 70),
    home = make("flat", 4, -30);
  home.units[0].occupied = true;
  s.objects.push(
    r,
    make("water", -4, -35),
    make("solar", -4, -25),
    home,
    make("store", 4, -23),
  );
  settle(s);
  assess(s);
  return { s, home, r };
}
test("nearby services improve demand and capacity, and a new floor preserves the old tax base", () => {
  const { s, home } = district();
  const before = s.satisfaction,
    pressure = zoneDemand(s);
  s.objects.push(make("clinic", 4, -38), make("security", -6, -30));
  settle(s);
  assess(s);
  assert.ok(s.satisfaction > before);
  assert.ok(zoneDemand(s).house > pressure.house);
  const tax = taxes(home);
  for (let i = 0; i < 7; i++) develop(s, addFloor);
  assert.equal(home.units.length, 2);
  assert.ok(taxes(home) > tax);
});
test("congestion, pollution and tax suppress RCI and arrivals until recovery", () => {
  const { s, home, r } = district();
  const baseline = s.satisfaction;
  r.load = 140;
  assert.ok(assess(s) < baseline);
  const traffic = s.satisfaction;
  home.environment.air = 20;
  assert.ok(assess(s) < traffic);
  s.economy.taxRate = 150;
  assess(s);
  assert.ok(s.satisfaction < 40);
  assert.ok(Object.values(zoneDemand(s)).every((x) => x === 0));
  addFloor(home);
  s.clock = 12;
  applications(s, () => 0);
  assert.ok(!home.units[1].expected);
  for (let i = 0; i < 7; i++) develop(s, addFloor);
  assert.ok(home.abandoned);
  assert.equal(taxes(home), 0);
  r.load = 0;
  s.economy.taxRate = 100;
  settle(s);
  develop(s, addFloor);
  assert.ok(!home.abandoned);
  assert.ok(zoneDemand(s).house > 0);
});
test("unhappy families can move away on the daily tick", () => {
  const { s, home } = district();
  s.economy.taxRate = 150;
  tick(s, () => 0);
  assert.equal(home.units[0].occupied, false);
});
test("emergency credit requires debt and expires after ten weeks of hourly payments", () => {
  const s = createCity();
  assert.equal(emergencyLoan(s), false);
  s.money = -6000;
  assert.ok(emergencyLoan(s));
  assert.equal(emergencyLoan(s), false);
  assert.equal(weekly(s).repayment, 550);
  for (let i = 0; i < week * 10; i++) {
    s.day = 1 + Math.floor(i / 24);
    s.clock = i % 24;
    economyTick(s);
    economyTick(s);
  }
  assert.equal(weekly(s).repayment, 0);
  assert.equal(s.money, -6500);
});

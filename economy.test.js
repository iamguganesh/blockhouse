import test from "node:test";
import assert from "node:assert/strict";
import { fresh, make, accrue, apartments } from "./src/sim.js";
import { settle } from "./src/life.js";
import {
  startEconomy,
  weekly,
  capitalCost,
  expansion,
  extend,
  operating,
  taxes,
  develop,
  START,
} from "./src/economy.js";
import { quote } from "./src/purchases.js";
import { growZones } from "./src/zone.js";
import { closeMonth, autoCollect } from "./src/progress.js";
function town(k = 0) {
  const s = startEconomy(fresh(), true);
  const road = make("road", 0, -16, -Math.PI / 2, 70);
  const assets = [
    road,
    ...["water", "solar", "security", "clinic", "firehouse"].map((t, i) =>
      make(t, 5, -46 + i * 6),
    ),
  ];
  for (const b of assets) {
    b.capital = quote(s, b);
    s.money -= b.capital;
    s.objects.push(b);
  }
  for (let i = 0; i < 20; i++) {
    const home = make("flat", i < 15 ? -4 : 4, -46 + (i < 15 ? i : i - 5) * 4);
    Object.assign(home, { lotW: 3, lotD: 3, roadId: road.id, zoned: true });
    home.units[0].occupied = i < k;
    s.objects.push(home);
  }
  settle(s);
  return s;
}
test("35 asphalt cells, starter utilities and three emergency buildings leave ₹6,425, break even around 13 of 20 lots", () => {
  const s = town(13);
  assert.equal(s.money, 6425);
  assert.equal(weekly(s).cost, 374);
  assert.ok(Math.abs(weekly(s).net - 27.96) < 0.05);
  assert.ok(weekly(town(12)).net < 0);
  assert.ok(weekly(town(14)).net > 0);
  assert.ok(weekly(town(0)).sprawl > 0);
});
test("all five private sectors cost zero and wait for utilities on their own streets", () => {
  for (const [kind, type] of Object.entries({
    house: "flat",
    store: "store",
    factory: "factory",
    farm: "farm",
    company: "company",
  })) {
    const s = startEconomy(fresh(), true),
      r = make("road", 0, -30, -Math.PI / 2, 42);
    assert.equal(quote(s, { type }, 20), 0);
    s.objects.push(
      r,
      make("water", 4, -36),
      make("road", 18, -30, -Math.PI / 2, 42),
      make("solar", 14, -36),
    );
    s.zones = [{ kind, grid: true, plots: [[4, -22, 0, 3, 3, r.id]] }];
    settle(s);
    assert.equal(growZones(s, 10, { [kind]: 100 }), false);
    s.objects.push(make("road", 9, -30, 0, 18));
    settle(s);
    const b = growZones(s, 10, { [kind]: 100 });
    assert.equal(b.type, type);
    settle(s);
    assert.ok(b.connected);
    assert.equal(s.money, START);
    if (b.units) assert.ok(!b.units[0].unlisted);
  }
});
test("budgets, extensions, services and policy", () => {
  const s = town(13),
    water = s.objects[2];
  s.economy.budget.water = 50;
  settle(s);
  assert.equal(water.capacity, 3600);
  assert.equal(operating(s, water), 14);
  assert.equal(expansion(water), 910);
  extend(water);
  settle(s);
  assert.equal(water.capacity, 7200);
  assert.ok(operating(s, water) < 28);
  s.economy.policies.conservation = true;
  s.economy.fees = true;
  settle(s);
  assert.equal(weekly(s).policy, 22);
  assert.ok(weekly(s).fees > 0);
});
test("upgrades, density stress, abandonment and recovery", () => {
  const s = town(13),
    home = s.objects[7],
    tax = taxes(home);
  for (let i = 0; i < 7; i++) develop(s);
  assert.ok(taxes(home) > tax);
  apartments(home);
  settle(s);
  for (let i = 0; i < 7; i++) develop(s);
  assert.ok(home.abandoned);
  assert.equal(taxes(home), 0);
  extend(s.objects[2]);
  extend(s.objects[3]);
  const stops = [make("busstop", -4, -40), make("busstop", -4, -20)];
  s.objects.push(...stops, make("university", 6, -30));
  s.lines = [{ ids: stops.map((o) => o.id) }];
  settle(s);
  develop(s);
  assert.deepEqual(home.missing, []);
  assert.ok(!home.abandoned);
});
test("hourly settlement is idempotent, keeps fractional cash and never adds private rent or sales again", () => {
  const s = town(12),
    start = s.money,
    net = weekly(s).net;
  for (let i = 0; i < 168; i++) {
    s.day = 1 + Math.floor(i / 24);
    s.clock = i % 24;
    accrue(s);
    accrue(s);
  }
  assert.ok(Math.abs(s.money - start + s.economy.carry - net) < 1e-6);
  const balance = s.money;
  s.day = 31;
  autoCollect(s);
  closeMonth(s);
  assert.equal(s.money, balance);
  assert.equal(s.statements[0].net, Math.round(net));
});
test("terrain and tier prices", () => {
  const r = make("road", 0, 45, 0, 4);
  assert.equal(capitalCost(r), 320);
  assert.equal(capitalCost({ ...r, tunnel: true }), 480);
  assert.equal(capitalCost({ ...r, z: 0, wide: true }), 360);
  assert.equal(capitalCost({ type: "clinic", level: 3 }), 17200);
});
test("settle old saves exactly once", () => {
  const s = fresh(),
    cash = s.money;
  s.rentEarned = 20;
  s.objects.push({ ...make("store", 2, 3), sales: 50, salesPaid: 35 });
  startEconomy(s);
  startEconomy(s);
  assert.equal(s.money, cash + 35);
});

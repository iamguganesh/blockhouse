import { test } from "node:test";
import assert from "node:assert/strict";
import { createCity, make, accrue, normalize } from "./src/sim.js";
import { settle, resolveVisits } from "./src/life.js";
import { updateHarvest } from "./src/grid.js";
import { monthly, closeLedger, weekly } from "./src/economy.js";
import { journal, sector, purchase } from "./src/commerce.js";
function town() {
  const s = createCity();
  s.peak = 25;
  s.clock = 8;
  s.weather = "Clear";
  const r = make("road", 0, -16, -Math.PI / 2, 70),
    h = make("flat", -4, -30),
    store = make("store", 4, -30),
    mill = make("factory", -4, -22),
    office = make("company", 4, -22),
    farm = make("farm", 4, -14);
  h.units = [
    ...Array.from({ length: 20 }, () => ({
      locals: 5,
      quality: 1,
      cond: 100,
      rent: 900,
    })),
  ];
  s.objects.push(
    r,
    h,
    store,
    mill,
    office,
    farm,
    make("water", 4, -40),
    make("solar", -4, -40),
  );
  settle(s);
  updateHarvest(s);
  return { s, h, store, mill, office, farm };
}
function run(s, end = 18) {
  for (let i = s.clock; i <= end; i++) {
    s.clock = i;
    accrue(s);
    const prior = JSON.stringify(s.economy);
    accrue(s);
    assert.equal(JSON.stringify(s.economy), prior);
  }
}
test("Private trade creates city levies only on activity and survives saving mid-shift", () => {
  const { s, mill, office, store, farm } = town();
  s.objects.push({...make("granary",4,-8),grain:300,marketId:farm.marketId,connected:true,cond:100}); // Stored grain supplies shops before the next harvest.
  for (const b of [mill, office, store, farm])
    assert.ok(b.connected && b.localStaff, b.type);
  const start = s.money;
  run(s, 12);
  assert.equal(store.trade.customers, 32);
  assert.equal(store.trade.city, 12.8);
  assert.equal(store.sales, 256);
  assert.ok(mill.stock > 0);
  const saved = normalize(JSON.parse(JSON.stringify(s)));
  saved.clock = 13;
  run(saved);
  const d = journal(saved),
    m = saved.objects.find((a) => a.id === mill.id);
  assert.equal(m.trade.output, m.trade.imports);
  assert.equal(m.trade.deliveries, 32);
  assert.equal(m.trade.exports, m.trade.output - 32);
  assert.equal(m.stock, 0);
  assert.ok(d.imports > 0 && d.exports > 0 && d.offices > 0 && d.produce > 0);
  assert.ok(Math.abs(saved.money + saved.economy.carry - start - d.net) < 1e-6);
  assert.equal(monthly(saved).net, Math.round(d.net));
  const cash = saved.money;
  closeLedger(saved);
  assert.equal(saved.money, cash);
  for (let i = 2; i < 11; i++) {
    saved.day = i;
    journal(saved);
  }
  assert.deepEqual(
    saved.economy.days.map((d) => d.day),
    [10, 9, 8, 7, 6, 5, 4],
  );
});
test("Named customers pay once on checkout. No purchases when closed, unstaffed or disconnected", () => {
  const { s, h, store } = town();
  h.units = [{ occupied: true, quality: 1, cond: 100, rent: 900 }];
  settle(s);
  const p = h.units[0].family[0];
  Object.assign(p, { history: [], dest: store.id, path: [], plan: "Shopping" });
  store.staff = 1;
  assert.equal(purchase(s, store), false);
  s.clock = 10;
  resolveVisits(s);
  resolveVisits(s);
  assert.equal(store.sales, 8);
  assert.equal(journal(s).retail, 0.4);
  store.staff = 0;
  assert.equal(purchase(s, store), false);
  store.staff = 1;
  store.connected = false;
  assert.equal(purchase(s, store), false);
});
test("Blackouts halt production, preserve goods and stop billing. Rates follow consumption", () => {
  const { s, mill, store, office } = town();
  s.economy.fees = true;
  assert.ok(weekly(s).fees > 0);
  run(s, 9);
  const stock = mill.stock;
  s.objects.find((o) => o.type === "solar").cond = 0;
  settle(s);
  assert.equal(weekly(s).fees, 0);
  s.clock = 10;
  run(s);
  assert.equal(mill.stock, stock);
  assert.equal(journal(s).exports, undefined);
  assert.equal(journal(s).offices, undefined);
  assert.equal(purchase(s, store), false);
  assert.ok(sector(office)[1] > 0);
});
test("Office receipts depend on sector and time worked, with no billing before settlement", () => {
  const result = (id, start) => {
    const { s, office } = town();
    office.id = id;
    s.clock = start;
    run(s, 16);
    assert.equal(journal(s).offices, undefined);
    s.clock = 17;
    run(s, 17);
    return journal(s).offices;
  };
  assert.ok(result("1", 8) > result("0", 8));
  assert.equal(result("1", 8), 2 * result("1", 12));
});
test("Shop demand stays in its connected market. Rain lowers demand and unsold production ships out", () => {
  const { s, store, mill } = town();
  s.weather = "Rain";
  mill.marketId = "other";
  run(s);
  assert.equal(store.trade.customers, 25);
  assert.equal(mill.trade.deliveries, 0);
  assert.equal(mill.trade.exports, mill.trade.output);
});
test("Service fees use delivered utilities and occupied parking, and bank tax leaves deposits intact", () => {
  const { s, h } = town();
  const lot = make("parking", 10, 12);
  lot.cars = [1, 2];
  lot.cond = 100;
  s.objects.push(lot);
  h.units[0].account = { savings: 10000, bank: "branch" };
  assert.equal(weekly(s).fees, 0);
  s.economy.fees = true;
  assert.equal(weekly(s).services.parking, 7);
  run(s, 17);
  assert.equal(journal(s).bank, 1);
  assert.equal(h.units[0].account.savings, 10000);
  assert.ok(journal(s).water > 0 && journal(s).power > 0);
});

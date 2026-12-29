import test from "node:test";
import assert from "node:assert/strict";
import { fresh, make, tick, normalize } from "./src/sim.js";
import { settle, people, routines, resolveVisits, walk } from "./src/life.js";
import {
  nextRequest,
  requested,
  fulfill,
  rememberBuild,
  undo,
  collect,
  autoCollect,
  closeMonth,
  balances,
} from "./src/progress.js";
import { price } from "./src/config.js";

test("a named resident visits a nearby tree before the reward is paid", () => {
  const s = fresh(),
    house = make("flat", 0, -4);
  house.units[0].occupied = true;
  s.objects.push(house);
  settle(s);
  const [a, b] = people(s);
  a.interest = "Gardener";
  b.interest = "Gardener";
  s.clock = 10;
  nextRequest(s);
  const tree = make("tree", 5, -4);
  s.objects.push(tree);
  settle(s);
  const other = make("tree", 25, 18),
    cash = s.money;
  assert.equal(s.request.type, "tree");
  assert.ok(!requested(s, a, other));
  fulfill(s, b, tree);
  assert.equal(s.money, cash);
  routines(s);
  assert.equal(a.dest, tree.id);
  assert.equal(s.money, cash);
  walk(a, 99);
  resolveVisits(s);
  assert.equal(s.money, cash + 80);
  resolveVisits(s);
  nextRequest(s);
  assert.equal(s.favours, 1);
  assert.equal(s.request, undefined);
  s.day++;
  nextRequest(s);
  assert.notEqual(s.request.type, "tree");
});
test("rent is never counted twice across collection, reload and month close", () => {
  const s = fresh(),
    store = make("store", 4, 6);
  store.sales = 88;
  s.objects.push(store);
  settle(s);
  s.rentEarned = 234.5;
  s.day = 30;
  assert.equal(collect(s), 234);
  assert.equal(collect(s), 0);
  const resumed = normalize(JSON.parse(JSON.stringify(s)));
  resumed.rentEarned += 65.5;
  assert.equal(balances(resumed).net, 288);
  tick(resumed);
  assert.equal(resumed.money, 48288);
  assert.deepEqual(resumed.statements[0], {
    month: 1,
    rent: 300,
    sales: 88,
    upkeep: 100,
    net: 288,
  });
  assert.equal(collect(resumed), 0);
  assert.equal(balances(resumed).sales, 0);
});
test("undo refunds the exact price once and never evicts a family", () => {
  const s = fresh(),
    road = { ...make("road", 1, 5, 0, 7), surface: "sand" };
  s.objects.push(road);
  s.money -= price(road);
  rememberBuild(s, road);
  assert.ok(undo(s));
  assert.equal(s.money, 48000);
  assert.ok(!undo(s));
  const house = make("flat", 1, -5);
  s.objects.push(house);
  rememberBuild(s, house);
  house.units[0].occupied = true;
  assert.ok(!undo(s));
  house.units[0].occupied = false;
  s.clock += 3;
  assert.ok(!undo(s));
});
test("neighbour referrals raise demand without uncapped growth", async () => {
  const { demand } = await import("./src/sim.js");
  const s = fresh(),
    home = make("flat", 0, -4);
  const chance = () => demand(s, home, home.units[0]).chance;
  const base = chance();
  s.favours = 10;
  assert.ok(Math.abs(chance() - base * 1.2) < 0.0001);
  s.favours = 50;
  assert.ok(Math.abs(chance() - base * 1.2) < 0.0001);
});

test("automatic rent and sales survive reload and are deducted once at settlement", () => {
  const s = fresh(),
    shop = make("store", 4, 6);
  s.objects.push(shop);
  s.rentEarned = 234.5;
  shop.sales = 88;
  s.day = 30;
  assert.equal(autoCollect(s), 322);
  assert.equal(autoCollect(s), 0);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(autoCollect(copy), 0);
  copy.rentEarned += 65.5;
  copy.objects.find((o) => o.type === "store").sales += 8;
  assert.equal(autoCollect(copy), 74);
  const expected = balances(copy).net;
  copy.day = 31;
  closeMonth(copy);
  assert.equal(copy.money, s.money - 322 + expected);
  assert.equal(copy.statements[0].sales, 96);
  assert.equal(copy.statements[0].rent, 300);
  assert.equal(autoCollect(copy), 0);
});
test("switching to automatic after a manual payment carries fractions and credits only unpaid earnings", () => {
  const s = fresh(),
    shop = make("store", 4, 6);
  s.objects.push(shop);
  s.autoCollect = false;
  s.rentEarned = 4.75;
  shop.sales = 8;
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(autoCollect(copy), 0);
  assert.equal(collect(copy), 4);
  copy.autoCollect = true;
  assert.equal(autoCollect(copy), 8);
  copy.rentEarned += 0.25;
  assert.equal(autoCollect(copy), 1);
  copy.objects = copy.objects.filter((o) => o.type !== "store");
  assert.equal(balances(copy).sales, 8);
  assert.equal(autoCollect(copy), 0);
});

test("completed wishes persist and a different neighbour gets the next turn", () => {
  const s = fresh(), home = make("flat",0,-4);
  home.units[0].occupied = true;
  s.objects.push(home);
  settle(s);
  const [a,b] = people(s);
  a.interest = b.interest = "Gardener";
  nextRequest(s);
  const tree = make("tree",4,-4);
  s.objects.push(tree);
  fulfill(s, a, tree);
  s.objects.pop();
  const resumed = normalize(JSON.parse(JSON.stringify(s)));
  resumed.day++;
  nextRequest(resumed);
  assert.equal(resumed.request.resident, b.id);
  assert.notEqual(resumed.request.type, "tree");
  assert.deepEqual(people(resumed).find(p => p.id === a.id).fulfilledWishes, ["tree"]);
});

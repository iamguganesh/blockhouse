import test from "node:test";
import assert from "node:assert/strict";
import { fresh, normalize, make, apartments } from "./src/sim.js";
import { people, settle, routines, walk, resolveVisits } from "./src/life.js";
import { curtains, admit, seatsAt } from "./src/shows.js";
import { quote, recordPurchase } from "./src/purchases.js";
import { rememberBuild, undo, balances, closeMonth } from "./src/progress.js";

test("shows pay once per time slot and admissions are capped, saved and already settled", () => {
  const s = fresh(),
    o = make("cinema", 0, 0);
  s.objects.push(o);
  settle(s);
  assert.equal(curtains(s), 8);
  assert.equal(curtains(s), 0);
  for (let i = 0; i < seatsAt(o); i++)
    assert.equal(admit(s, o, { id: i, mood: 0 }), i);
  assert.equal(admit(s, o, { id: 99 }), -1);
  const restored = normalize(JSON.parse(JSON.stringify(s)));
  const cinema = restored.objects.at(-1);
  assert.equal(curtains(restored), 0);
  assert.equal(admit(restored, cinema, { id: 2 }), 2);
  assert.equal(restored.money, 48038);
  assert.equal(balances(restored).shows, 38);
  restored.clock = 18;
  cinema.cond = 0;
  assert.equal(curtains(restored), 0);
  cinema.cond = 100;
  cinema.level = 2;
  assert.equal(curtains(restored), 10);
  assert.equal(cinema.performances, 2);
  restored.day = 31;
  const cost = balances(restored).upkeep;
  closeMonth(restored);
  assert.equal(restored.money, 48048 - cost);
  assert.equal(restored.statements[0].shows, 48);
  assert.equal(restored.showIncome, 0);
});
test("residents walk to a performance, take different seats and leave afterwards", () => {
  const s = fresh(),
    o = make("theatre", 0, -4),
    h = make("flat", 0, 5, Math.PI);
  apartments(h);
  for (const u of h.units) u.occupied = true;
  s.objects.push(o, h, make("road", 0, 0, 0, 24));
  o.id = "theatre";
  settle(s);
  s.clock = 17;
  s.meetingDay = 1;
  curtains(s);
  routines(s);
  const fans = people(s).filter((p) => p.dest === o.id);
  assert.ok(fans.length >= 2);
  assert.equal(o.show.audience.length, 0);
  for (const p of fans) walk(p, 100);
  resolveVisits(s);
  resolveVisits(s);
  assert.equal(o.show.audience.length, fans.length);
  assert.ok(fans.every((p) => p.seat));
  assert.equal(new Set(fans.map((p) => p.x + "," + p.z)).size, fans.length);
  assert.equal(s.money, 48012 + 3 * fans.length);
  s.clock = 18;
  routines(s);
  assert.ok(fans.every((p) => p.dest !== o.id));
});
test("multi-plot costs match successive purchases and old saves count pending zones once", () => {
  const s = fresh(),
    house = { type: "flat" },
    apt = { ...house, roomsPerFloor: 5 };
  assert.equal(quote(s, house, 3), 8000 + 8400 + 8800);
  recordPurchase(s, house, 3);
  assert.equal(quote(s, house), 9200);
  assert.equal(quote(s, apt), 24000);
  delete s.purchases;
  s.objects.push(make("flat", 0, 0));
  s.zones = [
    {
      kind: "house",
      plots: [
        [5, 0],
        [10, 0],
      ],
    },
  ];
  normalize(s);
  normalize(s);
  assert.equal(quote(s, house), 9200);
});
test("undo reverses the price step and refunds exactly what was paid", () => {
  const s = fresh(),
    o = make("comedy", 0, 0);
  recordPurchase(s, o);
  assert.equal(quote(s, o), 3570);
  s.money -= quote(s, o);
  s.objects.push(o);
  rememberBuild(s, o);
  assert.equal(quote(s, o), 3740);
  assert.equal(undo(s), true);
  assert.equal(s.money, 48000);
  assert.equal(quote(s, o), 3570);
  assert.equal(quote(s, { type: "theatre" }), 5800);
  for (const type of ["road", "tree", "lamp"]) {
    const before = quote(s, { type });
    recordPurchase(s, { type });
    assert.equal(quote(s, { type }), before);
  }
});

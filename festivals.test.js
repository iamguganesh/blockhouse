import test from "node:test";
import assert from "node:assert/strict";
import { fresh, make, normalize } from "./src/sim.js";
import { settle, people, routines, walk, resolveVisits } from "./src/life.js";
import {
  proposal,
  advanceFestival,
  budget,
  decide,
  festivalPlan,
} from "./src/festivals.js";
const zero = () => 0;
function town(peak = 3000) {
  const s = fresh();
  s.peak = peak;
  const o = make("flat", 0, -4);
  o.units[0].occupied = true;
  s.objects.push(o, make("road", 0, 0, 0, 16), make("road", 0, 12, 0, 18));
  settle(s);
  return s;
}
test("late street and city permits require residents and local streets", () => {
  const s = town(2999),
    ps = people(s);
  assert.equal(proposal(s, ps), undefined);
  s.peak = 3000;
  assert.equal(proposal(s, []), undefined);
  const f = proposal(s, ps, zero);
  assert.deepEqual(f.sites, [s.objects[2].id]);
  assert.equal(f.city, false);
  assert.ok(decide(s, f, false));
  s.peak = 5000;
  assert.equal(proposal(s, ps), undefined);
  s.day = s.nextFestival;
  const city = proposal(s, ps, zero);
  assert.equal(city.city, true);
  assert.equal(city.sites.length, 2);
  assert.ok(city.fee > f.fee);
  s.day = city.day;
  advanceFestival(s, ps);
  assert.equal(s.lastFestival.result, "Request expired");
  assert.equal(s.money, 48000);
  s.objects = s.objects.filter((o) => !o.len || o.highway);
  s.day = s.nextFestival;
  assert.equal(proposal(s, ps), undefined);
});
test("fees and budgets settle once, and losing a venue cancels the permit", () => {
  const s = town(),
    ps = people(s),
    f = proposal(s, ps, zero);
  assert.ok(budget(f, 0, 2).risk > budget(f, 2, 2).risk);
  assert.ok(budget(f, 1, 2).turnout > budget(f, 1, 0).turnout);
  s.money = 0;
  assert.equal(decide(s, f, true, 2, 2), false);
  assert.ok(decide(s, f, true, 1, 1));
  assert.equal(decide(s, f, true), false);
  assert.equal(s.money, 750);
  s.objects = s.objects.filter((o) => !f.sites.includes(o.id));
  advanceFestival(s, ps);
  assert.equal(s.money, 0);
  assert.ok(!s.festival);
});
test("booked streets survive saving, rain delays, guests walk to site, dance and go home", () => {
  let s = town();
  const f = proposal(s, people(s), zero);
  decide(s, f, true);
  s = normalize(JSON.parse(JSON.stringify(s)));
  const ps = people(s);
  s.day = f.day;
  s.clock = 0;
  s.weather = "Rain";
  advanceFestival(s, ps);
  assert.equal(s.festival.day, f.day + 1);
  s.day++;
  s.clock = 16;
  s.weather = "Clear";
  advanceFestival(s, ps);
  assert.equal(
    festivalPlan(s, ps[1], { x: 100, z: 100 }, s.objects, 0),
    undefined,
  );
  routines(s);
  assert.equal(ps[0].plan, "Festival");
  assert.equal(ps[0].dest, f.sites[0]);
  assert.ok(ps[0].path.length);
  for (const p of ps) walk(p, 100);
  resolveVisits(s);
  resolveVisits(s);
  assert.equal(ps[0].activity, "Festival");
  assert.equal(s.festival.guests.filter((id) => id === ps[0].id).length, 1);
  const mood = ps[0].mood;
  s.clock = 21;
  advanceFestival(s, ps, () => 0.99);
  routines(s);
  assert.equal(ps[0].mood, mood + 3);
  assert.notEqual(ps[0].plan, "Festival");
  assert.ok(!s.festival);
});
test("crowd incidents charge cleanup once and reduce visitor mood", () => {
  const s = town(5000),
    ps = people(s),
    f = proposal(s, ps, zero);
  decide(s, f, true, 0, 2);
  s.day = f.day;
  s.clock = 16;
  advanceFestival(s, ps);
  f.guests.push(ps[0].id);
  s.clock = 21;
  const before = s.money;
  advanceFestival(s, ps, zero);
  advanceFestival(s, ps, zero);
  assert.equal(s.money, before - 5000);
  assert.equal(ps[0].mood, -3);
});

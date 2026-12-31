import test from "node:test";
import assert from "node:assert/strict";
import { fresh, make, normalize } from "./src/sim.js";
import { demolitionPlan, demolish } from "./src/demolition.js";
import { footprintsOverlap, frontage } from "./src/frontage.js";

test("clearing a home frees its frontage across saves and records departures once", () => {
  const s = fresh();
  const home = { ...make("flat", 0, -2.8), lotW: 1.96, lotD: 1.96 };
  home.units[0].locals = 3;
  s.objects.push(make("road", 0, 0, 0, 10), home);
  const available = city => frontage(city.objects, lot =>
    !city.objects.some(o => footprintsOverlap(o, lot))
  ).some(p => p.x === home.x && p.z === home.z);
  assert.equal(available(s), false);
  const money = s.money;
  const plan = demolitionPlan(s, home);
  assert.equal(demolish(s, home, plan), true);
  assert.equal(demolish(s, home, plan), false);
  assert.equal(s.demographics.at(-1).departures, 3);
  assert.equal(s.money, money);
  const saved = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(available(saved), true);
  saved.objects.push(make("flat", home.x, home.z));
  assert.equal(available(saved), false);
});

test("street removal keeps buildings and releases only its pending lots", () => {
  const s = fresh();
  const road = make("road", 0, 0, 0, 10);
  const home = { ...make("flat", 0, -5), roadId: road.id };
  s.objects.push(road, home);
  const other = [10, 10, 0, 2, 2, "another", 80];
  s.zones = [{ grid: true, kind: "house", time: 2,
    plots: [[0, 3, 0, 2, 2, road.id, 90], other] }];
  s.purchases = { flat: 2 };
  const money = s.money;
  const plan = demolitionPlan(s, road);
  assert.equal(plan.plots.length, 1);
  assert.ok(demolish(s, road, plan));
  assert.deepEqual(s.zones[0].plots, [other]);
  assert.equal(s.money, money + 90);
  assert.equal(s.purchases.flat, 1);
  assert.ok(s.objects.includes(home));
  assert.equal(home.roadId, undefined);
  assert.ok(!s.objects.some(o => footprintsOverlap(road, o)));
});

test("protected, occupied service and changed selections cannot be confirmed", () => {
  const s = fresh();
  const home = make("flat", 0, 0);
  s.objects.push(home);
  const plan = demolitionPlan(s, home);
  assert.equal(demolish(s, s.objects[0], plan), false);
  home.investor = true;
  assert.equal(demolish(s, home, plan), false);
  delete home.investor;
  s.pickups = [{ home: home.id }];
  assert.equal(demolish(s, home, plan), false);
  s.pickups = [];
  s.incident = { evacuation: { trips: [{ home: home.id }] } };
  assert.equal(demolish(s, home, plan), false);
  delete s.incident;
  home.units[0].locals = 1;
  assert.equal(demolish(s, home, plan), false);
  assert.equal(s.objects.length, 2);
});

import {demolishGroup} from "./src/demolition.js";
test("drag demolition validates the complete group before removing any site",()=>{
  const s=fresh(),r=make("road",0,1,0,15),h=make("flat",0,5);
  s.objects.push(r,h);
  const select=o=>({o,plan:demolitionPlan(s,o)});
  const group=[r,h].map(select);
  assert.equal(demolishGroup(s,[...group,select(s.objects[0])]),false);
  assert.equal(demolishGroup(s,[...group,group[0]]),false);
  h.units[0].locals=4;
  assert.equal(demolishGroup(s,group),false);
  assert.ok(s.objects.includes(r));
  assert.equal(demolishGroup(s,[r,h].map(select)),true);
  assert.equal(s.objects.length,1);
  assert.equal(s.demographics.at(-1).departures,4);
});

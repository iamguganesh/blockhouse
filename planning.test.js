import test from "node:test";
import assert from "node:assert/strict";
import {
  make,
  apartments,
  normalize,
  fresh,
  announceRent,
  accrue,
  tick,
  applications,
  setRent,
  leaveChance,
  demand,
  occupancy,
  linked,
} from "./src/sim.js";
import { network, accessRoute, street, snap } from "./src/roads.js";
import { people, activePeople, settle } from "./src/life.js";
import { growZones, zonePlots } from "./src/zone.js";
import { shuttle } from "./src/community.js";
import { price, unlocks } from "./src/config.js";

test("curved streets join the highway, charge by length and unlock listings", () => {
  const s = fresh(),
    plots = zonePlots([0, -9], [12, 4], () => true);
  assert.deepEqual(plots, [
    [2.5, -6.5],
    [9, -6.5],
    [2.5, 1],
    [9, 1],
  ]);
  s.zones = [{ kind: "apartment", plots, rich: true }];
  assert.equal(growZones(s, 3), false);
  const o = growZones(s, 1);
  settle(s);
  assert.equal(o.units.length, 10);
  assert.equal(o.units[0].quality, 2);
  assert.ok(!demand(s, o, o.units[0]).why.includes("Safety"));
  setRent(o.units[0], 500);
  applications(s, () => 0);
  assert.ok(!o.units[0].expected);
  const start = snap(s.objects, { x: 19, z: -51 });
  assert.ok(Math.abs(start.x - start.z - 70) < 0.01);
  const pts = [start, { x: 7, z: -23 }, { x: -4, z: -6 }, { x: -9, z: 5 }];
  const parts = street(pts);
  assert.ok(parts.length > 2);
  assert.ok(
    parts.reduce((sum, p) => sum + price(p), 0) >
      price(street(pts.slice(0, 2))[0]),
  );
  s.objects.push(...parts.map((r) => ({ ...make("road", 0, 0), ...r })));
  settle(s);
  assert.ok(accessRoute(network(s.objects), o).length > 3);
  assert.equal(linked(s).size, parts.length + 1);
  s.clock += 2;
  applications(s, () => 0);
  assert.equal(o.units.filter((u) => u.expected).length, 1);
  shuttle(s, 3);
  assert.equal(occupancy(o).filled, 1);
  assert.equal(people(s).length, 2);
});
test("notice survives a save, charges old rent, renews once and relets later", () => {
  let s = fresh();
  const a = apartments(make("flat", 0, -4));
  s.day = 29;
  s.objects.push(a, make("flat", 12, 0));
  a.units[0].occupied = a.units[1].occupied = true;
  a.units[1].rent = 1000;
  a.units[2].rent = 4950;
  a.units[3].unlisted = true;
  settle(s);
  const original = people(s)[0].id;
  assert.ok(announceRent(s, a, 100));
  assert.ok(announceRent(s, a, 200));
  tick(s, () => 0.999);
  assert.equal(a.units[0].rent, 900);
  for (let i = 0; i < 720; i++) accrue(s);
  s = normalize(JSON.parse(JSON.stringify(s)));
  const b = s.objects[1];
  const rolls = [0, 0.999];
  assert.match(
    tick(s, () => rolls.shift()),
    /1 stayed · 1 moved out/,
  );
  assert.equal(s.statements[0].rent, 1900);
  assert.equal(s.objects[2].units[0].rent, 900);
  assert.equal(b.units[1].rent, 1200);
  assert.equal(b.units[2].rent, 5000);
  assert.ok(b.units[3].unlisted);
  assert.equal(b.rentNotice, undefined);
  applications(s, () => 0);
  assert.ok(!b.units[0].expected);
  tick(s, () => 0.999);
  applications(s, () => 0);
  shuttle(s, 3);
  assert.ok(b.units[0].occupied);
  assert.notEqual(b.units[0].family[0].id, original);
  assert.equal(b.units[0].rent, 1100);
  assert.equal(b.renewals.decisions.length, 2);
});
test("families weigh a raise against their own budget", () => {
  const s = fresh(),
    o = make("flat", 0, 0),
    u = o.units[0];
  s.objects.push(o);
  u.occupied = true;
  settle(s);
  u.family[0].budgetFactor = 1.2;
  const chance = leaveChance(s, o, u, 150);
  assert.ok(chance < leaveChance(s, o, u, 350));
  u.family[0].budgetFactor = 0.8;
  assert.ok(chance < leaveChance(s, o, u, 150));
});
test("old road keeps a highway link without an automatic arch", () => {
  const s = fresh();
  s.objects = [
    { ...make("road", 33, 2.5, 0, 84), fixed: true, gate: true },
    make("flat", 0, -4),
  ];
  normalize(s);
  normalize(s);
  assert.equal(s.objects.filter((o) => o.highway).length, 1);
  assert.ok(!s.objects.some((o) => o.gate));
  assert.ok(linked(s).has(s.objects[0]));
});
test("dense cities retain their real population while rotating outdoor activity", () => {
  const s = fresh();
  s.graphics = "low";
  s.zones = [
    {
      ...unlocks.at(-1),
      kind: "apartment",
      plots: Array.from({ length: 67 }, (_, i) => [
        (i % 9) * 6 - 26,
        Math.floor(i / 9) * 7 - 20,
      ]),
    },
  ];
  while (s.zones.length)
    for (const u of growZones(s, 4).units) {
      setRent(u, 800);
      u.occupied = true;
    }
  settle(s);
  assert.equal(people(s).length, 5025);
  assert.equal(activePeople(s).length, 48);
  const first = activePeople(s)[0];
  s.day++;
  assert.ok(!activePeople(s).includes(first));
  assert.ok(JSON.stringify(s).length < 5000000);
});

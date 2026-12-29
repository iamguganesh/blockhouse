import test from "node:test";
import assert from "node:assert/strict";
import { make, createCity } from "./src/sim.js";
import { startIncident, civicDay, protections, rescue, respond } from "./src/civic.js";
import { evacuate, aftershock, bunkerCapacity } from "./src/bunkers.js";
import { requirement } from "./src/progression.js";
import { hazard } from "./src/deaths.js";

function district(count, shelters) {
  const s = createCity();
  s.peak = 50000;
  const house = make("flat", 0, -3);
  house.units[0].locals = count;
  const street = make("road", 0, 0, 0, 48);
  s.objects.push(house, street);
  for (let i = 0; i < shelters; i++)
    s.objects.push({ ...make("shelter", 7 + i * 7, -3), cond: 100, level: 1 });
  const e = startIncident(s, protections.find(p => p.type === "shelter"), house);
  e.opens = 8;
  return { s, house, street, e };
}
test("bunker milestone, overflow, second site and real mortality accounting", () => {
  assert.equal(requirement({ type: "shelter" }), 50000);
  for (const [sites, expected] of [[0, 0], [1, 120], [2, 200]]) {
    const { s, house, e } = district(200, sites);
    respond(s);
    assert.equal(e.safe, false);
    assert.equal(evacuate(s, 7), undefined);
    assert.equal(evacuate(s, 8).traveling, expected);
    assert.equal(evacuate(s, 14).inside, expected);
    const result = aftershock(s, () => 0.05);
    assert.equal(result.deaths, 200 - expected);
    assert.equal(house.units[0].locals, expected);
    assert.equal(s.pickups?.length || 0, result.deaths);
    assert.equal(s.demographics?.at(-1)?.deaths || 0, result.deaths);
    assert.equal(aftershock(s), undefined);
    assert.equal(hazard(s, house, null, () => 0), undefined);
    civicDay(s);
    assert.equal(s.lastIncident.result.survivors, expected);
  }
});
test("route breaks, disabled sites and late starts prevent admission", () => {
  const { s, street, e } = district(30, 1);
  street.cond = 0;
  assert.equal(evacuate(s, 10).outside, 30);
  street.cond = 100;
  const site = s.objects.at(-1);
  site.cond = 0;
  assert.equal(bunkerCapacity(site), 0);
  assert.equal(evacuate(s, 12).outside, 30);
  site.cond = 100;
  assert.equal(evacuate(s, 23).outside, 30);
  assert.equal(aftershock(s, () => 1).sheltered, 0);
});
test("crew reduces risk without cancelling exposure, saved trips keep their places", () => {
  const { s, e } = district(180, 1);
  evacuate(s, 9);
  assert.ok(rescue(s));
  assert.ok(!rescue(s));
  assert.equal(e.safe, false);
  const restored = JSON.parse(JSON.stringify(s));
  assert.equal(evacuate(restored, 15).inside, 120);
  assert.equal(aftershock(restored, () => 0.06).deaths, 0);
});
test("named households, nearby residents and distant homes have separate outcomes", () => {
  const { s, house } = district(0, 0);
  Object.assign(house.units[0], { occupied: true, family: [{ id: 1, name: "A" }, { id: 2, name: "B" }] });
  const other = make("flat", 14, -3), far = make("flat", 38, -3);
  for (const o of [other, far]) o.units[0].locals = 3;
  s.objects.push(other, far);
  const result = aftershock(s, () => 0.05);
  assert.equal(result.exposed, 5);
  assert.equal(result.deaths, 2);
  assert.equal(house.units[0].occupied, false);
  assert.equal(other.units[0].locals, 3);
  assert.equal(far.units[0].cond, 100);
  assert.equal(s.pickups[0].cause, "Earthquake");
});

test("the same set of survival draws favors protected residents", () => {
  const deaths = [];
  for (const sites of [0, 1, 2]) {
    const { s } = district(200, sites);
    let i = 0;
    deaths.push(aftershock(s, () => ((i++ * 37) % 200 + 0.5) / 200).deaths);
  }
  assert.ok(deaths[0] > deaths[1] && deaths[1] > deaths[2]);
});

test("visible residents follow their reservation and shelter until the all-clear", async () => {
  const { routines, settle, walk, resolveVisits } = await import("./src/life.js");
  const { s, house } = district(0, 1);
  house.units[0].occupied = true;
  settle(s);
  s.clock = 9;
  evacuate(s);
  routines(s);
  const person = house.units[0].family[0];
  assert.equal(person.dest, s.objects.at(-1).id);
  assert.ok(person.path.length > 0);
  walk(person, 100);
  resolveVisits(s);
  assert.equal(person.activity, "Sheltering");
  delete s.incident;
  s.clock = 10;
  routines(s);
  assert.notEqual(person.dest, s.objects.at(-1).id);
});

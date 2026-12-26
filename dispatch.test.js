import test from "node:test";
import assert from "node:assert/strict";
import { make, fresh, normalize } from "./src/sim.js";
import { settle, contains } from "./src/life.js";
import {
  serviceStep,
  dispatch,
  schedule,
  assigned,
  invalidateRoutes,
  responseOption,
} from "./src/dispatch.js";
import { civicDay, protections, startIncident } from "./src/civic.js";
import { payday, ledger } from "./src/banking.js";
import { serviceVehicle, model } from "./src/models.js";

function layout(type) {
  const s = fresh(),
    base = make(type, -12, -5),
    home = make("flat", 11, 12);
  home.units[0].occupied = true;
  const roads = [
    make("road", -7, 0, 0, 18),
    make("road", 2, 6, Math.PI / 2, 12),
    make("road", 8, 12, 0, 12),
  ];
  home.z = 16;
  s.objects.push(...roads, base, home);
  settle(s);
  s.clock = 7;
  return { s, base, home, roads };
}
for (const rule of [
  ...protections.slice(0, 2),
  { type: "clinic", risk: "Medical emergency", loss: 900, damage: 0 },
]) {
  test(
    rule.risk + " waits for arrival on a turning road, then vehicle returns",
    () => {
      const { s, home, roads } = layout(rule.type);
      const patient = home.units[0].family[0];
      patient.health = 55;
      const incident = startIncident(s, rule, home);
      assert.ok(dispatch(s));
      assert.ok(!dispatch(s));
      const vehicle = assigned(s);
      assert.ok(!incident.safe);
      let onSite = false;
      for (let i = 0; i < 600 && s.trips.length; i++) {
        serviceStep(s, 0.05);
        assert.ok(roads.some((r) => contains(r, vehicle, 0.2)));
        if (vehicle.wait > 0 && !vehicle.returning) {
          assert.ok(Math.hypot(vehicle.x - home.x, vehicle.z - home.z) < 6);
          onSite = true;
        }
        if (incident.safe) assert.ok(onSite);
      }
      assert.ok(incident.safe);
      assert.equal(s.trips.length, 0);
      if (rule.type === "clinic") assert.equal(patient.health, 100);
      assert.ok(serviceVehicle(rule.type).children.length > 10);
    },
  );
}
test("a cut street blocks dispatch and a mid-route demolition cancels the call", () => {
  const { s, home, roads } = layout("firehouse");
  roads[1].cond = 0;
  startIncident(s, protections[1], home);
  assert.equal(responseOption(s), null);
  roads[1].cond = 100;
  invalidateRoutes(s);
  schedule(s);
  serviceStep(s, 1);
  assert.ok(assigned(s));
  s.objects.splice(s.objects.indexOf(roads[1]), 1);
  invalidateRoutes(s);
  serviceStep(s, 20);
  assert.ok(!s.incident.safe);
  assert.ok(!assigned(s));
});
test("a waste truck visits both homes, survives a reload and unloads only on return", () => {
  const { s, home, base } = layout("landfill");
  const near = make("flat", -3, -5);
  near.units[0].occupied = true;
  s.objects.push(near);
  settle(s);
  schedule(s);
  assert.ok(s.trips.length);
  assert.equal(home.waste, 2);
  serviceStep(s, 1);
  assert.equal(near.waste, 1);
  assert.ok(!base.stored);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  invalidateRoutes(copy);
  const first = copy.objects.find((o) => o.id === near.id),
    last = copy.objects.find((o) => o.id === home.id);
  let separate = false;
  for (let i = 0; i < 500 && copy.trips.length; i++) {
    serviceStep(copy, 0.1);
    if (first.waste === 0 && last.waste === 2) separate = true;
  }
  assert.ok(separate);
  assert.equal(last.waste, 0);
  assert.equal(copy.objects.find((o) => o.id === base.id).stored, 3);
  assert.equal(copy.trips.length, 0);
});
test("disconnected homes retain uncollected waste across days", () => {
  const { s, home, roads } = layout("recycling");
  roads[1].cond = 0;
  schedule(s);
  s.day++;
  schedule(s);
  serviceStep(s, 40);
  assert.equal(home.waste, 4);
  assert.equal(home.picked, 0);
});
test("banks keep resident savings separate from city funds and cash theft", () => {
  const { s, home } = layout("bank");
  const u = home.units[0],
    balance = s.money;
  payday(s);
  assert.ok(u.account.bank === undefined);
  assert.equal(u.account.savings, 0);
  const branch = make("bank", 16, 9);
  s.objects.push(branch);
  settle(s);
  payday(s);
  const saved = u.account.savings;
  assert.ok(saved > 0);
  assert.equal(s.money, balance);
  assert.equal(ledger(s, branch)[0].savings, saved);
  startIncident(s, protections[0], home);
  civicDay(s);
  assert.equal(u.account.savings, saved);
  assert.ok(s.lastIncident.stolen > 0);
  assert.equal(
    normalize(JSON.parse(JSON.stringify(s))).objects.find(
      (o) => o.id === home.id,
    ).units[0].account.savings,
    saved,
  );
  u.occupied = false;
  settle(s);
  assert.equal(ledger(s).length, 0);
  assert.ok(model(branch).children.length);
});

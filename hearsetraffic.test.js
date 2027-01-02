import test from "node:test";
import assert from "node:assert/strict";
import { createCity, make, normalize } from "./src/sim.js";
import { settle } from "./src/life.js";
import { schedule, serviceStep, invalidateRoutes } from "./src/dispatch.js";
import { hazard, logDeath } from "./src/deaths.js";
import { neighbourhoodDay } from "./src/utilities.js";
import { laneGap } from "./src/spacing.js";
import { drive } from "./src/traffic.js";
import { serviceVehicle } from "./src/models.js";
function town() {
  const s = createCity(),
    h = make("flat", 12, 4),
    g = make("graveyard", -12, 4),
    r = make("road", 0, 0, 0, 32);
  s.objects.push(r, h, g);
  s.peak = 7500;
  s.day = 301;
  s.weather = "Snow";
  h.units[0].occupied = true;
  settle(s);
  return { s, h, g, r };
}
test("snow exposure, illness and actual unresolved incidents have distinct causes", () => {
  const { s, h } = town();
  const [p] = h.units[0].family;
  p.health = 40;
  assert.equal(
    hazard(s, h, p, () => 0),
    "Winter cold",
  );
  s.incident = { target: h.id, service: "firehouse", safe: true };
  s.weather = "Clear";
  p.health = 32;
  assert.equal(
    hazard(s, h, p, () => 0),
    "Illness",
  );
  s.incident.safe = false;
  assert.equal(
    hazard(s, h, p, () => 0),
    "House fire",
  );
  assert.equal(
    hazard(s, h, p, () => 0),
    "Illness",
  );
});
test("burial requires a complete road trip, follows a detour after a break and survives reload", () => {
  const { s, h, g, r } = town();
  const [p] = h.units[0].family;
  s.weather = "Clear";
  p.health = 95;
  p.age = 79;
  neighbourhoodDay(s, () => 0);
  assert.equal(s.pickups.length, 1);
  schedule(s);
  assert.ok(serviceVehicle("hearse").children.length);
  assert.equal(s.trips[0].kind, "hearse");
  assert.equal(s.trips[0].to, h.id);
  serviceStep(s, 2);
  r.cond = 0;
  invalidateRoutes(s);
  schedule(s);
  assert.equal(s.trips.length, 0);
  assert.equal(s.pickups.length, 1);
  assert.equal(g.memorials, undefined);
  r.cond = 100;
  invalidateRoutes(s);
  schedule(s);
  for (let i = 0; i < 400 && !s.trips[0]?.returning; i++) serviceStep(s, 0.1);
  assert.ok(s.trips[0].returning);
  assert.equal(g.memorials, undefined);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  schedule(copy);
  serviceStep(copy, 20);
  assert.equal(copy.deathLog[0].cause, "Natural causes");
  assert.equal(copy.deathLog[0].x, 12);
  assert.equal(copy.pickups.length, 0);
  assert.equal(copy.objects.find((o) => o.id === g.id).memorials.length, 1);
});
test("a hearse waits behind a visiting car then continues", () => {
  const { s, h } = town();
  logDeath(s, h, h.units[0], null, "Natural causes");
  schedule(s);
  const t = s.trips[0],
    leader = { x: t.x + 8, z: t.z, angle: Math.PI / 2 };
  const signals = { lights: [], visitors: [leader] };
  serviceStep(s, 5, signals);
  assert.ok(t.x <= leader.x - 2.3 && t.x > leader.x - 4);
  signals.visitors = [];
  serviceStep(s, 4, signals);
  assert.ok(t.x > leader.x);
});
test("a resident queues for a service truck at low frame rates without blocking other lanes or flyovers", () => {
  const car = {
    status: "Arriving",
    road: { arrival: [{}, { x: 50, z: 0 }], junctions: [] },
    x: 0,
    z: 0,
    angle: Math.PI / 2,
    scale: 1,
    velocity: 9,
    index: 1,
    bay: { x: 50, z: 0 },
  };
  const truck = { kind: "waste", x: 6, z: 0, angle: car.angle };
  const s = { clock: 18, vehicles: { a: car }, trips: [truck], objects: [] };
  drive(s, 2);
  assert.ok(car.x > 2 && car.x <= 3.2);
  assert.ok(car.velocity < 1e-6);
  assert.equal(laneGap(car, [{ ...truck, z: 1.2 }]), Infinity);
  truck.lift = 3;
  drive(s, 2);
  assert.ok(car.x > 6);
});

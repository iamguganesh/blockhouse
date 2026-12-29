import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "./fixture.js";
import { make, normalize } from "./src/sim.js";
import { assignCars } from "./src/traffic.js";

test("old standalone lots clear once and commuters use the rotated home bay", () => {
  const s = fresh(), home = s.objects[0], unit = home.units[0], p = unit.family[0];
  const lot = {...make("parking", 0, 0), capital: 1200};
  Object.assign(home, {x:18, z:-14, a:-Math.PI/2, lotW:5, lotD:5});
  s.objects.push(lot, make("road", 13, -7.5, Math.PI/2, 20));
  s.lastBuild = {id:lot.id};
  s.vehicles = {[p.id]:{lot:lot.id}};
  p.dest = unit.parking = lot.id;
  normalize(s);
  assert.equal(s.lastBuild, undefined);
  assert.equal(p.dest, home.id);
  assert.equal(s.vehicles[p.id], undefined);
  assert.ok(!s.objects.includes(lot));
  normalize(s);
  assert.equal(s.money, 21200);
  assignCars(s);
  const car = s.vehicles[p.id];
  assert.equal(car.lot, home.id);
  assert.equal(car.bay.x, 16.5);
  assert.ok(car.road?.arrival.length);
});

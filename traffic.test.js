import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "./fixture.js";
import { make } from "./src/sim.js";
import { assignCars, drive, overlaps } from "./src/traffic.js";
import { contains } from "./src/life.js";
function street() {
  const s = fresh();
  const lot = make("parking", 18, -14, Math.PI / 2);
  lot.cars = [1, 2, 3, 4];
  s.objects.push(lot, make("road", 13, -7.5, Math.PI / 2, 20));
  assignCars(s);
  return s;
}
test("disconnected and broken roads do not permit a cross-country shortcut", () => {
  const s = street(),
    road = s.objects.at(-1);
  for (const [z, cond] of [
    [-12, 100],
    [-7.5, 0],
  ]) {
    Object.assign(road, { z, cond });
    assignCars(s);
    assert.ok(Object.values(s.vehicles).every((c) => c.status === "Blocked"));
  }
  Object.assign(road, { cond: 100 });
  assignCars(s);
  assert.ok(Object.values(s.vehicles).every((c) => c.status === "Away"));
});
test("two full lots share a junction without overlapping or leaving the road", () => {
  const s = street();
  const lot = make("parking", 6, -2);
  lot.cars = [5, 6, 7, 8];
  s.objects.push(lot);
  assignCars(s);
  const cars = Object.values(s.vehicles),
    roads = s.objects.filter((o) => o.type === "road");
  let reversed = false,
    slowed = false;
  for (const [clock, status] of [
    [16, "Parked"],
    [9, "Away"],
    [15, "Parked"],
  ]) {
    s.clock = clock;
    for (let frame = 0; frame < 350; frame++) {
      drive(s, 0.3);
      const visible = cars.filter((c) => c.status !== "Away");
      for (const [i, c] of visible.entries()) {
        for (const other of visible.slice(i + 1))
          assert.ok(
            !overlaps(c, other),
            "overlap " + c.id + " and " + other.id,
          );
        if (Math.hypot(c.x - c.bay.x, c.z - c.bay.z) > 6)
          assert.ok(
            roads.some((r) => contains(r, c)),
            JSON.stringify([c.x, c.z]),
          );
        if (
          c.status === "Leaving" &&
          c.velocity > 0 &&
          c.road.departure[c.index]?.reverse
        )
          reversed = true;
        if (c.braking) slowed = true;
      }
    }
    assert.deepEqual(
      cars.map((c) => c.status),
      cars.map(() => status),
    );
  }
  assert.ok(reversed && slowed);
});

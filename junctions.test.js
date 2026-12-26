import test from "node:test";
import assert from "node:assert/strict";
import { make, fresh } from "./src/sim.js";
import { layout, spawn, step, phase, stopGap } from "./src/junctions.js";
import { dist, street } from "./src/roads.js";
function town() {
  const s = fresh();
  s.objects.push(make("road", 10, -42, Math.PI / 2, 18));
  return s;
}
test("a visible highway car leaves its lane, visits the end of the street and merges back", () => {
  const n = layout(town().objects),
    cars = spawn(n.h);
  let visitor,
    deep = false,
    red = false;
  for (let i = 0; i < 1200; i++) {
    const before = cars.map((c) => ({ x: c.x, z: c.z }));
    step(n, cars, 0.04);
    visitor ??= cars.find((c) => c.route);
    if (
      cars.some(
        (c) =>
          !c.route &&
          c.v < 0.1 &&
          Math.abs(c.x - 5) < 0.1 &&
          phase(n.time, true) === "red",
      )
    )
      red = true;
    if (!visitor) continue;
    assert.ok(dist(before[visitor.id], visitor) < 0.5);
    if (visitor.z > -35) deep = true;
    if (!visitor.route) {
      assert.ok(deep);
      assert.equal(visitor.z, n.h.z + 1.94);
      assert.ok(visitor.x >= 14);
      if (red) return;
    }
  }
  assert.fail("missing trip or red light queue");
});
test("a second highway link provides a through route and local junctions get separate phases", () => {
  const s = town();
  s.objects.push(
    make("road", 18, -40, 0, 16),
    make("road", 26, -45.5, Math.PI / 2, 11),
  );
  const n = layout(s.objects),
    cars = spawn(n.h);
  assert.equal(n.lights.length, 3);
  const p = { x: 10, z: -35 };
  assert.equal(stopGap(n, p, 0, -1), Infinity);
  n.time = 10;
  assert.ok(Number.isFinite(stopGap(n, p, 0, -1)));
  let completed = 0;
  for (let i = 0; i < 3600; i++) {
    const through = cars.filter((c) => c.route && c.route.turn == null);
    step(n, cars, 0.04);
    completed += through.filter((c) => !c.route).length;
    assert.ok(
      !(phase(n.time, true) === "green" && phase(n.time, false) === "green"),
    );
  }
  assert.ok(completed >= 3);
});
test("an isolated street, broken link and a flyover crossing cannot create false entrances", () => {
  const s = town();
  s.objects[1].cond = 0;
  s.objects.push(
    make("road", 12, -18, 0, 9),
    make("bridge", 0, -51, Math.PI / 2),
  );
  assert.equal(layout(s.objects).entries.length, 0);
  assert.equal(layout(s.objects).lights.length, 0);
});
test("a curved road is one trip with no signals on its bends", () => {
  const s = fresh();
  s.objects.push(
    ...street([
      { x: 10, z: -51 },
      { x: 10, z: -40 },
      { x: 17, z: -31 },
    ]),
  );
  const n = layout(s.objects);
  assert.equal(n.lights.length, 1);
  assert.equal(n.entries.length, 1);
  assert.ok(n.entries[0].routes[0].points.some((p) => p.x > 16));
});

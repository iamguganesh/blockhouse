import test from "node:test";
import assert from "node:assert/strict";
import { make } from "./src/sim.js";
import { route, walk } from "./src/life.js";
import { layout, control, phase } from "./src/junctions.js";
import { curbSnap, pathCrossings } from "./src/footways.js";
const street = () => make("road", 0, 0, 0, 30);
const link = () => make("path", 0, 0, Math.PI / 2, 12);
test("snap to the curb in local street coordinates", () => {
  assert.deepEqual(curbSnap([street()], { x: 4, z: 1 }), { x: 4, z: 1.38 });
  const r = { ...street(), wide: true, a: Math.PI / 2 };
  assert.ok(Math.abs(curbSnap([r], { x: -3, z: 5 }).x + 2.48) < 1e-6);
});
test("only active local connections create a crossing", () => {
  const p = link(),
    r = street();
  assert.ok(layout([r, p]).lights.some((j) => j.automatic));
  for (const objects of [
    [r],
    [r, { ...p, cond: 0 }],
    [{ ...r, highway: true }, p],
  ])
    assert.equal(pathCrossings(objects).length, 0);
});
for (const type of ["road", "path"])
  test(
    "pedestrians detour to stripes and request a safe phase at a " +
      type +
      " intersection",
    () => {
      const objects = [street(), make(type, 0, 0, Math.PI / 2, 26)];
      const start = { x: 3, z: -5 },
        p = { ...start, path: route(objects, start, { x: 3, z: 5 }) };
      const { lights } = layout(objects);
      assert.equal(walk(p, 100, lights), true);
      const j = lights.find((j) => j.request);
      assert.ok(j && p.z < 0);
      control(j, [], 3);
      assert.equal(j.stage, "amber");
      control(j, [], 1.3);
      for (const m of [true, false]) assert.equal(phase(j, m), "red");
      walk(p, 100, lights);
      assert.equal(p.z, 5);
      control(j, [], 4.1);
      assert.equal(j.stage, "green");
    },
  );
test("a nearby pavement beats a direct grass shortcut", () => {
  const path = route(
    [make("path", 0, 0, 0, 22)],
    { x: -9, z: 2 },
    { x: 9, z: 2 },
  );
  assert.ok(path.some((p) => Math.abs(p.x) < 1 && Math.abs(p.z) < 0.5));
});

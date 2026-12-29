import test from "node:test";
import assert from "node:assert/strict";
import { Box3 } from "three";
import { make } from "./src/sim.js";
import { batch, model } from "./src/models.js";

function checkLots(type, names) {
  for (const lotW of [1, 1.8])
    for (const lotD of [lotW, 3, 5, 7]) {
      const root = model({ ...make(type, 0, 0, 0), lotW, lotD });
      const bounds = new Box3().setFromObject(root, true);
      for (const [axis, size] of [
        ["x", lotW],
        ["z", lotD],
      ]) {
        assert.ok(
          bounds.min[axis] >= -size / 2 - 0.001 &&
            bounds.max[axis] <= size / 2 + 0.001,
        );
      }
      const shell = new Box3();
      for (const name of names) {
        const mesh = root.getObjectByName(name);
        if (mesh) shell.expandByObject(mesh, true);
      }
      assert.ok(shell.max.x - shell.min.x >= 0.8 * lotW);
      assert.ok(shell.max.z - shell.min.z >= 0.63 * lotD);
      let draws = 0;
      batch(root).traverse((m) => {
        if (m.isMesh) draws++;
      });
      assert.ok(draws <= 6);
    }
}
test("narrow houses extend into deep lots and fit legacy plots", () =>
  checkLots("flat", ["Cottage", "Rear wing"]));
test("office floors fill the frontage and follow the street", () =>
  checkLots("company", ["Office"]));
test("workshops fit loading bays and roof vents within the lot", () =>
  checkLots("factory", ["Workshop"]));

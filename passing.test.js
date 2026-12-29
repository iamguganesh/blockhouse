import test from "node:test";
import assert from "node:assert/strict";
import { step } from "./src/junctions.js";

test("drivers wait for a gap, pass and return on both carriageways", () => {
  for (const side of [-1, 1]) {
    const lane = side === 1 ? 3 : 2;
    const net = { time: 0, lights: [], h: { x: 0, z: 0, len: 400 }, entries: [] };
    const car = { side, lane, outer: true, x: 0, z: side * 1.94, v: 7 };
    const truck = { ...car, truck: true, x: 8 * side };
    const blocker = { ...car, lane: lane - 2, outer: false, z: side * 0.73 };
    step(net, [car, truck, blocker], 0.05);
    assert.ok(!car.shift);
    let passed = false;
    for (let i = 0; i < 200; i++) {
      step(net, [car, truck], 0.05);
      if (!car.outer) passed = true;
      assert.ok(Math.abs(car.x - truck.x) > 2.9 || Math.abs(car.z - truck.z) > 1);
    }
    assert.ok(passed && car.outer && !car.shift && (car.x - truck.x) * side > 5);
  }
});

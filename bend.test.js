import test from "node:test";
import assert from "node:assert/strict";
import { curved, parallelLane, atDistance, dist } from "./src/roads.js";
import { step } from "./src/junctions.js";

test("opposing visitors take turns and clear a narrow bend", () => {
  for (const angle of [0.6, 0.8, 1, 1.2, 1.4, Math.PI / 2, 1.8, 2, 2.2]) {
    const line = [{ x: 0, z: -60 }, { x: 0, z: 0 },
      { x: 60 * Math.sin(angle), z: 60 * Math.cos(angle) }];
    for (const offset of [-3, -2, -1, -0.5, 0, 0.5, 1, 2, 3]) {
      const cars = [line, [...line].reverse(), line, [...line].reverse()].map((way, id) => {
        const points = curved(parallelLane(way), 0.86);
        const len = points.slice(1).reduce((d, p, i) => d + dist(points[i], p), 0);
        const s = 50 + (id % 2) * offset - (id >= 2 ? 5 : 0);
        return { id, s, v: 4, lane: id, route: { points, len, entryLength: 0,
          exitLength: 0 }, ...atDistance(points, s) };
      });
      const net = { time: 0, h: { len: 200 }, lights: [], bridges: [], entries: [] };
      for (let i = 0; i < 260 && cars.every(c => c.s < 110); i++) {
        step(net, cars, 0.05);
        for (const a of cars) for (const b of cars) if (a !== b) assert.ok(dist(a,b)>0.88);
      }
      assert.ok(cars.every(c => c.s > 65), JSON.stringify([angle, offset, cars.map(c=>c.s)]));
    }
  }
});

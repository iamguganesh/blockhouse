import test from "node:test";
import assert from "node:assert/strict";
import { foundationTiles } from "./src/paving.js";

test("foundation courses meet at the corners without covering the garden or centre", () => {
  for (const [w, d, compact] of [
    [0.98, 0.82, true],
    [2.94, 2.94],
    [3.19, 3.61],
    [5.19, 4.12],
  ]) {
    const blocks = [];
    foundationTiles(
      (color, x, y, z, width, h, depth) => {
        assert.ok(width > 0 && depth > 0);
        assert.ok(Math.abs(x) + width / 2 <= w / 2 + 1e-6);
        assert.ok(Math.abs(z) + depth / 2 <= d / 2 + 1e-6);
        assert.ok(Math.abs(x) > width / 2 || Math.abs(z) > depth / 2);
        blocks.push({ x, z, width, depth, h });
      },
      0,
      0,
      w,
      d,
      0.063,
      compact,
    );
    const beds = blocks.filter((b) => b.h === 0.026);
    assert.equal(beds.length, 4);
    const stones = blocks.filter((b) => b.h === 0.022);
    assert.ok(stones.length >= 10);
    for (const [i, a] of stones.entries()) {
      for (const b of stones.slice(i + 1)) {
        assert.ok(
          Math.abs(a.x - b.x) > (a.width + b.width) / 2 ||
            Math.abs(a.z - b.z) > (a.depth + b.depth) / 2,
        );
      }
    }
  }
});

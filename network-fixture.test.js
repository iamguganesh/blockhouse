import { test } from "node:test";
import assert from "node:assert/strict";
import { createCity, normalize } from "./src/sim.js";
import { networkFixture } from "./network-fixture.js";
import { weekly, privateLot } from "./src/economy.js";
import { people } from "./src/life.js";
import { routes } from "./src/transit.js";
import { bankDistance } from "./src/river.js";
import { box2 } from "./src/config.js";
test("Dense network survives a saved game round trip with working transit and utility networks", () => {
  const city = normalize(
    JSON.parse(JSON.stringify(networkFixture(createCity()))),
  );
  assert.equal(people(city).length, 53);
  assert.equal(routes(city).length, 1);
  assert.ok(!routes(city)[0].error);
  for (const b of city.objects.filter(privateLot))
    assert.deepEqual(b.missing, []);
  const f = weekly(city);
  assert.ok(f.tax > 0 && f.net < 0);
  assert.equal(createCity().objects.length, 1);
});
test("Waterfront lots are on land and clear of roads and each other", () => {
  const city = networkFixture(createCity());
  function bounds(o) {
    const { w, d } = box2(o),
      vertical = Math.abs(Math.sin(o.a)) > 0.5;
    return {
      x: o.x,
      z: o.z,
      w: (vertical ? d : w) / 2,
      d: (vertical ? w : d) / 2,
    };
  }
  for (const [i, o] of city.objects.entries()) {
    const a = bounds(o);
    for (const sign of [-1, 1])
      assert.ok(bankDistance(a.x + sign * a.w, a.z + a.d) > 0.6);
    for (const other of city.objects.slice(i + 1)) {
      if (o.type === "road" && other.type === "road") continue;
      const b = bounds(other);
      assert.ok(
        Math.abs(a.x - b.x) >= a.w + b.w - 0.05 ||
          Math.abs(a.z - b.z) >= a.d + b.d - 0.05,
        o.type + " vs " + other.type,
      );
    }
  }
});

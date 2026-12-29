import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, make, normalize, linked } from "./src/sim.js";
import { tiles, buy, owns, tileAt, borders } from "./src/land.js";
import {
  guidedPoint,
  planStreets,
  network,
  accessRoute,
  dist,
} from "./src/roads.js";
import { route } from "./src/life.js";
test("9 starting plots and 112 purchasable plots on an expanded motorway", () => {
  const s = fresh();
  assert.equal(tiles.length, 121);
  assert.equal(s.tiles.length, 9);
  assert.equal(borders(s).length, 864);
  for (const t of tiles) assert.equal(owns(s, t.x, t.z), !t.need);
  assert.equal(s.objects[0].len, 432);
  assert.equal(tileAt(198, 0), null);
});
test("multi-plot purchases are atomic and gated by population and cash", () => {
  const s = fresh();
  const initial = s.money;
  assert.equal(buy(s, [2]), false);
  s.peak = 100;
  assert.equal(buy(s, [2, 1]), false);
  assert.equal(s.money, initial);
  assert.equal(buy(s, [2, 2, 6]), true);
  assert.equal(s.money, initial - 10000);
  assert.equal(buy(s, [2]), false);
  assert.equal(owns(s, -72, -51), true);
  assert.equal(owns(s, -72, 0), false);
  const loaded = normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(loaded.tiles, s.tiles);
  loaded.money = 1;
  loaded.peak = 5000;
  assert.equal(buy(loaded, [0]), false);
});
test("existing expanded saves keep land and the same highway identity", () => {
  const s = fresh();
  delete s.tiles;
  s.radius = 66;
  const h = s.objects[0];
  h.len = 180;
  normalize(s);
  normalize(s);
  assert.equal(h.len, 432);
  assert.equal(owns(s, 62, 0), true);
  assert.equal(owns(s, 0, -63), true);
  assert.equal(owns(s, 120, 0), false);
});
test("outer tiles support road routes, foot travel and home access", () => {
  const s = fresh();
  s.peak = 4000;
  assert.ok(buy(s, [8]));
  const road = make("road", 144, -35, Math.PI / 2, 32),
    home = make("flat", 139, -29, Math.PI / 2);
  s.objects.push(road, home);
  assert.ok(linked(s).has(road));
  assert.ok(accessRoute(network(s.objects), home));
  assert.ok(route(s.objects, { x: 144, z: -33 }, { x: 144, z: -25 }));
});
test("guides find a perpendicular on slanted streets and close gaps to endpoints", () => {
  const r = make("road", 0, 0, Math.PI / 4, 18);
  const q = guidedPoint([r], { x: 7.1, z: 6.9 }, [{ x: 0, z: 0 }], 2);
  assert.ok(Math.abs(q.x - q.z) < 1e-6);
  const end = 9 / Math.sqrt(2);
  assert.ok(
    dist(guidedPoint([r], { x: 6, z: -6 }, [], 2), { x: end, z: -end }) < 0.01,
  );
  const parts = planStreets(
    [
      { x: 0, z: 0 },
      { x: 15, z: 10 },
    ],
    "Elbow",
  );
  assert.deepEqual(
    parts.map((r) => r.len),
    [15, 10],
  );
});

test("southern districts can be purchased, saved and mapped without remapping old IDs", () => {
  for(const t of tiles) {
    assert.equal(tileAt(t.x,t.z),t);
    assert.ok(Number.isFinite(t.need));
  }
  const s=fresh();
  s.peak=35000;
  assert.ok(buy(s,[120]));
  assert.ok(owns(normalize(JSON.parse(JSON.stringify(s))),180,324));
  assert.equal(tileAt(180,342),null);
});

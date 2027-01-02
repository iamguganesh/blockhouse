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
  for (const t of tiles) assert.equal(owns(s, t.x, t.z), t.starter);
  assert.equal(s.objects[0].len, 432);
  assert.equal(tileAt(198, 0), null);
});
test("existing cities get two free expansions once, even with no population or funds",()=>{
  const s=fresh();
  s.money=0;
  s.peak=0;
  assert.equal(buy(s,[2,6,8]),false);
  assert.equal(buy(s,[2,2,6]),true);
  assert.equal(s.money,0);
  assert.equal(owns(s,-72,-51),true);
  const loaded=normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(loaded.landGrants,0);
  assert.equal(buy(loaded,[7]),false);
  loaded.money=tiles[7].price;
  assert.equal(buy(loaded,[7]),true);
  assert.equal(loaded.money,0);
});
test("multi-plot quotes use grants on the costliest plots and reject bad selections",()=>{
  const s=fresh(),initial=s.money;
  assert.equal(buy(s,[2,999]),false);
  assert.equal(buy(s,[13,2]),false);
  assert.equal(buy(s,[2,120,8]),false);
  assert.equal(buy(s,[2,1]),false);
  assert.equal(buy(s,[29]),false);
  assert.equal(s.landGrants??2,2);
  assert.equal(buy(s,[11,2,6]),true);
  assert.equal(s.money,initial-tiles[11].price);
  assert.equal(buy(s,[2]),false);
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
  for(const id of [6,7,8]) assert.ok(buy(s,[id]));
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
    assert.ok(Number.isFinite(t.price));
  }
  const s=fresh();
  s.peak=35000;
  s.money=100000;
  assert.equal(buy(s,[120]),false);
  for(const id of [24,25,26,59,61,63,65,76,87,98,109,120]) assert.ok(buy(s,[id]));
  assert.ok(owns(normalize(JSON.parse(JSON.stringify(s))),180,324));
  assert.equal(tileAt(180,342),null);
});

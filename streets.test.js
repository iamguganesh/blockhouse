import test from "node:test";
import assert from "node:assert/strict";
import { fresh, make } from "./src/sim.js";
import { layout, control, stopGap, phase } from "./src/junctions.js";
import { trafficMix } from "./src/audio.js";
import { route, local, waitAtLight } from "./src/life.js";
import { roadLoads, speedFactor, roadside } from "./src/streets.js";
import { forestIndex } from "./src/forest.js";
test("forest clearance follows the road, shares roots between segments and survives reload", () => {
  const a = [-32, -24, 1],
    b = [-36, -28, 1],
    c = [-36, -20, 1];
  const cut = forestIndex([a, b, c]);
  const road = make("road", -32, -24, -Math.PI / 4, 20);
  assert.deepEqual([...cut([road, road])].sort(), [b, a].sort());
  assert.equal(cut([road], cut([road])).size, 0);
  assert.equal(cut([JSON.parse(JSON.stringify(road))]).size, 2);
  assert.equal(cut([]).size, 0);
});
test("walkers can use the cleared part of a forest", () => {
  const r = make("road", -32, -24, 0, 37),
    from = { x: -48, z: -24 };
  assert.equal(route([], from, r), null);
  assert(route([r], from, r)?.length);
});
test("roadside fixtures follow a rotated street and skip highways", () => {
  const h = fresh().objects[0],
    r = make("road", 1, -4, 0.6, 20);
  assert.equal(roadside([h], h), null);
  const snap = roadside([r], local(r, 2, -0.2));
  assert(Math.abs(snap.along - 2) < 0.01);
  assert.deepEqual(snap.lamp, local(r, snap.along, -2.12));
});
test("pedestrian requests stop both directions then release traffic", () => {
  const s = fresh(),
    r = make("road", 0, 0, 0, 32);
  r.signal = 0;
  s.objects.push(r);
  const net = layout(s.objects),
    j = net.lights[0];
  const p = {
    x: 0,
    z: 1.5,
    path: [
      { x: 0, z: 0 },
      { x: 0, z: 0.5 },
      { x: 0, z: 1 },
    ],
  };
  assert(!waitAtLight({ ...p, path: [{ x: 1, z: 1.5 }] }, net.lights));
  assert(waitAtLight(p, net.lights));
  control(j, [], 3);
  assert.equal(phase(j, true), "amber");
  for (const side of [-1, 1])
    assert(stopGap(net, { x: side * 7, z: 0.55 }, -side, 0) < 4);
  control(j, [], 1.3);
  assert.equal(phase(j, true), "red");
  assert(!waitAtLight(p, net.lights));
  control(j, [], 4.1);
  assert.equal(phase(j, true), "green");
  assert.equal(stopGap(net, { x: -7, z: 0.55 }, 1, 0), Infinity);
});
test("rush hour slows overloaded streets and an upgrade restores flow", () => {
  const r = make("road", 0, 0, 0, 28);
  r.surface = "asphalt";
  const net = { busy: roadLoads([r], 960, 8) };
  assert(speedFactor(net, r) < 1);
  assert.equal(speedFactor(net, { x: 0, z: 10 }), 1);
  assert.equal(roadLoads([r], 960, 12).length, 0);
  r.level = 2;
  assert.equal(roadLoads([r], 960, 8).length, 0);
});
test("engines attenuate with distance and zoom and parked cars stay silent", () => {
  const mix = (car, z = 1) =>
    trafficMix([[{ x: 3, z: 0, v: 7, ...car }]], { x: 0, z: 0 }, z, 0);
  assert(mix({}).traffic > mix({ x: 30 }).traffic);
  assert(mix({}).traffic > mix({}, 0.3).traffic);
  assert.equal(mix({ status: "Parked" }).traffic, 0);
  assert.equal(mix({ kind: "waste" }).siren, 0);
  assert(mix({ kind: "clinic" }).siren > 0);
});
test("natural trees clear the roofline but stay outside the house lot", () => {
  const near = [3, 0, 1], far = [5, 0, 1];
  const cut = forestIndex([near, far]);
  assert.deepEqual([...cut([make("flat", 0, 0)])], [near]);
});

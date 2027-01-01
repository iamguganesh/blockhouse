import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {
  terrainWindow,
  indexPlants,
  modelKey,
  retainModels,
} from "./src/viewBudget.js";
import { footprintsOverlap } from "./src/frontage.js";
import { walkingCost } from "./src/footways.js";

test("terrain redraws both detail levels after a camera pan", () => {
  const g = new T.PlaneGeometry(64, 64, 64, 64).rotateX(-Math.PI / 2);
  const show = terrainWindow(g, 64, 64);
  const full = new T.Box3(
    new T.Vector3(-100, -100, -100),
    new T.Vector3(100, 100, 100),
  );
  show(full, true, true);
  assert.equal(g.drawRange.count, 16 * 32 * 6);
  show(full, true);
  assert.equal(g.drawRange.count, 32 * 32 * 6);
  for (const side of [-1, 1]) {
    const center = new T.Vector3(side * 25, 0, 0);
    show(
      new T.Box3().setFromCenterAndSize(center, new T.Vector3(2, 2, 2)),
      false,
    );
    assert.ok(g.drawRange.count > 0 && g.drawRange.count < 64 * 64 * 6);
    for (const i of g.index.array.subarray(0, g.drawRange.count))
      assert.ok(side * g.attributes.position.getX(i) > 0);
  }
  show(full, false);
  assert.equal(g.drawRange.count, 64 * 64 * 6);
  assert.equal(new Set(g.index.array).size, 65 * 65);
});
test("plant clearing preserves color and position on re-entry", () => {
  const m = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    2,
  );
  const spots = [
    [0, 0],
    [14, 0],
  ];
  spots.forEach(([x], i) => {
    m.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0, 0));
    m.setColorAt(i, new T.Color(i ? 0xff0000 : 0x00ff00));
  });
  const select = indexPlants({
    m,
    spots,
    source: m.instanceMatrix.array.slice(),
  });
  const view = new T.Sphere(new T.Vector3(), 30);
  select(view, new Set([spots[0]]));
  assert.equal(m.count, 1);
  assert.equal(m.instanceMatrix.array[12], 14);
  assert.equal(m.instanceColor.getX(0), 1);
  select(view, new Set());
  assert.equal(m.count, 2);
  assert.equal(m.instanceColor.getY(0), 1);
});
test("model reuse preserves picking order and releases only stale geometry", () => {
  const world = new T.Group(),
    a = { type: "flat", level: 1 },
    b = { type: "store" };
  let disposed = 0;
  const draw = (objects) =>
    retainModels(world, objects, (o, old) => {
      const key = modelKey(o);
      if (old?.userData.key === key) return old;
      const root = new T.Mesh(new T.BoxGeometry());
      root.userData = { key, own: true };
      root.geometry.addEventListener("dispose", () => disposed++);
      return root;
    });
  draw([a, b]);
  const [one, two] = world.children;
  a.visits = 8;
  draw([b, a]);
  assert.equal(world.children[1], one);
  assert.equal(disposed, 0);
  a.level++;
  draw([b, a]);
  assert.equal(world.children[0], two);
  assert.notEqual(world.children[1], one);
  assert.equal(disposed, 1);
  draw([b]);
  assert.equal(disposed, 2);
});
test("rotated lots retain the five centimetre seam allowance", () => {
  for (const a of [0, Math.PI / 4, Math.PI / 2, -2.3]) {
    const road = { type: "road", a, x: 0, z: 0, len: 20, lotD: 2 };
    for (const d of [1.94, 1.96, 2, 3]) {
      const b = {
        type: "flat",
        a: a + Math.PI / 2,
        x: d * Math.sin(a),
        z: d * Math.cos(a),
        lotW: 2,
        lotD: 4,
      };
      assert.equal(footprintsOverlap(road, b), d < 1.95);
      assert.equal(footprintsOverlap(b, road), d < 1.95);
    }
  }
});
test("walking costs at diagonal lanes and crossings agree across bucket boundaries", () => {
  const lanes = Array.from({ length: 20 }, (_, i) => ({
    type: "road",
    x: i * 15 - 130,
    z: -8,
    a: i * 0.14,
    len: 10,
    wide: true,
  }));
  const cost = walkingCost(lanes, lanes);
  for (const o of lanes) {
    const local = walkingCost([o], [o]);
    for (let x = -5; x <= 5; x += 0.5)
      for (let z = -5; z <= 5; z += 0.5) {
        const p = { x: o.x + x, z: o.z + z };
        assert.equal(cost(p), local(p));
      }
  }
});

import { network } from "./src/roads.js";
test("network bounds preserve snapping at both ends of a rotated road",()=>{
  const vertical={type:"road",x:0,z:0,a:Math.PI/2,len:10};
  for(const sign of [-1,1]) for(const gap of [1.64,1.66]){
    const cross={type:"road",x:0,z:sign*(5+gap),a:0,len:8};
    const graph=network([vertical,cross],null,true);
    assert.equal(graph.get(vertical).some(n=>n.edges.some(e=>graph.get(cross).includes(e))),gap<1.65);
  }
});

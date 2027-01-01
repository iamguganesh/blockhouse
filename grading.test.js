import test from "node:test";
import assert from "node:assert/strict";
import { Scene, PlaneGeometry, Float32BufferAttribute } from "three";
import { gradeLots } from "./src/grading.js";
import { model } from "./src/models.js";
import { make } from "./src/sim.js";
import { height } from "./src/config.js";
test("graded pad follows the slope after rotation and disappears on demolition", () => {
  const scene = new Scene(),
    grade = gradeLots(scene, null);
  const o = { ...make("flat", 3, 8, 0.67), lotW: 5, lotD: 7 };
  const root = model(o);
  root.userData.owner = o;
  grade([root]);
  const mesh = scene.children[0],
    geo = mesh.geometry,
    p = geo.attributes.position;
  // The perimeter meets the hillside and interior tiles stay level.
  for (let i = 0; i < p.count; i++) {
    const outer = i % 8 === 0 || i % 8 === 7 || i < 8 || i >= p.count - 8;
    const y = outer
      ? height(p.getX(i), p.getZ(i)) - 0.025
      : root.children[0].position.y + 0.04;
    assert.ok(Math.abs(p.getY(i) - y) < 0.001);
  }
  grade([root]);
  assert.equal(mesh.geometry, geo);
  grade([]);
  assert.equal(mesh.visible, false);
});

test("adjacent homes share a lawn seam, terrain UVs and seasonal colors", () => {
  const terrain = new PlaneGeometry(20, 20, 20, 20).rotateX(-Math.PI / 2);
  const paint = new Float32BufferAttribute(
    new Float32Array(441 * 3).fill(0.25),
    3,
  );
  terrain.setAttribute("color", paint);
  const scene = new Scene(),
    grade = gradeLots(scene, null, terrain);
  const homes = [-3, 3].map((x) => {
    const o = { ...make("flat", x, 0), lotW: 5, lotD: 5 };
    const root = model(o);
    root.userData.owner = o;
    return root;
  });
  grade(homes);
  const mesh = scene.children[0],
    { position: p, uv, color } = mesh.geometry.attributes;
  let shared = 0;
  for (let i = 0; i < p.count; i++) {
    assert.ok(Math.abs(uv.getX(i) - (0.5 + p.getX(i) / 20)) < 0.0001);
    assert.ok(Math.abs(uv.getY(i) - (0.5 - p.getZ(i) / 20)) < 0.0001);
    assert.equal(color.getY(i), 0.25);
    if (p.getX(i) === 0 && Math.abs(p.getZ(i)) < 3) {
      shared++;
      assert.ok(p.getY(i) > height(0, p.getZ(i)));
    }
  }
  assert.equal(shared, 6);
  paint.array.fill(0.75);
  paint.needsUpdate = true;
  grade(homes);
  assert.equal(mesh.geometry.attributes.color.getX(0), 0.75);
  grade(homes.slice(0, 1));
  const remaining = mesh.geometry.attributes.position;
  for (let i = 0; i < remaining.count; i++)
    if (remaining.getX(i) === 0)
      assert.ok(
        Math.abs(remaining.getY(i) - height(0, remaining.getZ(i)) + 0.025) <
          0.001,
      );
});

test("a shallow house connects the steps to the sidewalk without a full garden platform", () => {
  const home = model({
    ...make("flat", 0, 0),
    style: 4,
    lotW: 3,
    lotD: 3,
    roadId: 1,
  });
  const link = home.getObjectByName("Sidewalk connection");
  assert.ok(link);
  assert.ok(
    Math.abs(
      link.position.z + (Math.cos(link.rotation.x) * link.scale.z) / 2 - 2.22,
    ) < 0.001,
  );
  assert.ok(
    Math.abs(
      link.position.z - (Math.cos(link.rotation.x) * link.scale.z) / 2 - 1.5,
    ) < 0.001,
  );
});

test("visible lots keep their own pads when panning or switching to overview",()=>{
  const scene=new Scene(), grade=gradeLots(scene,null);
  const roots=[0,20].map(x=>{
    const o=make("flat",x,8), root=model(o);
    root.userData.owner=o;
    return root;
  });
  grade(roots);
  const g=scene.children[0].geometry, all=g.index.array.slice();
  roots[0].visible=false;
  grade.select();
  assert.equal(g.drawRange.count,all.length/2);
  assert.deepEqual(g.index.array.slice(0,all.length/2),all.slice(all.length/2));
  roots[0].userData.overview=true;
  grade.select();
  assert.deepEqual(g.index.array,all);
});

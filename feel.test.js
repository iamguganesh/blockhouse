import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { feedback, variation, spring } from "./src/feel/feedback.js";
import { animateMaterial, skyMotion } from "./src/feel/atmosphere.js";
import { pop } from "./src/feel/site.js";
import { placementGhost } from "./src/feel/ghost.js";
const foot = { x: 4, y: 1, z: 3, w: 4, d: 4, a: 0, h: 6 };
function setup(reduced = false) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(),
    events = [];
  const root = new T.Group();
  root.position.set(4, 0, 3);
  const fx = feedback({
    scene,
    reduced,
    play: (name, opt) => events.push({ name, opt }),
  });
  const frame = (dt, draw = () => {}, ghost = null) =>
    fx.render(dt, cam, 35, ghost, draw);
  return { root, cam, scene, events, frame, fx };
}
test("ground-anchored rise, rebind, 200ms pop and one impact", () => {
  const { root, cam, scene, events, frame, fx } = setup();
  fx.attach("one", root, foot, 1);
  frame(0.5, () => {
    assert.equal(root.scale.y, 0.5);
    assert.equal(root.position.y, 0.5);
  });
  assert.equal(root.scale.y, 1);
  assert.equal(root.position.y, 0);
  const other = root.clone();
  fx.rebind(new Map([["one", other]]));
  frame(0.5, () => {
    assert.equal(other.scale.y, 1);
    assert.notEqual(cam.position.y, 0);
    assert.equal(scene.children[0].children[0].visible, false);
  });
  frame(0.1, () => assert.equal(other.scale.y, 1.06));
  frame(0.1, () => assert.equal(other.scale.y, 1));
  frame(0.65);
  assert.deepEqual(
    events.map((e) => e.name),
    ["thud"],
  );
  assert.equal(cam.position.y, 0);
  assert.equal(scene.children.length, 0);
  assert.equal(fx.active, 0);
  assert.deepEqual([0, 0.1, 0.2].map(pop), [1, 1.06, 1]);
});
test("road gesture coalesces audio, render failure restores transforms, cancel releases props", () => {
  const { root, cam, scene, events, frame, fx } = setup();
  fx.placed([foot, foot], "road");
  fx.attach("one", root, foot);
  assert.throws(
    () =>
      frame(0.05, () => {
        throw Error("interrupted");
      }),
    /interrupted/,
  );
  assert.equal(cam.position.y, 0);
  assert.equal(root.scale.y, 1);
  fx.rebind(new Map());
  frame(0.6);
  assert.equal(scene.children.length, 0);
  assert.deepEqual(
    events.map((e) => e.name),
    ["road"],
  );
});
test("spring step is independent of frame subdivision and random variation stays in range", () => {
  const whole = spring(0, 3, 0.08),
    half = spring(...spring(0, 3, 0.04), 0.04);
  assert.ok(whole.every((x, i) => Math.abs(x - half[i]) < 1e-10));
  assert.deepEqual(
    variation(() => 0),
    { pitch: 0.92, volume: 0.92 },
  );
  assert.deepEqual(
    variation(() => 1),
    { pitch: 1.08, volume: 1.08 },
  );
});
test("ghost reuses one model, leaves the transform and original material intact", () => {
  const { scene, frame } = setup();
  const original = new T.MeshBasicMaterial(),
    preview = placementGhost(
      scene,
      () => new T.Mesh(new T.BoxGeometry(), original),
      () => 1,
    );
  const g = preview.show({ ...foot, type: "clinic" }, 0xffffff);
  frame(0.03, () => assert.ok(g.object.position.y > 0.1), g);
  assert.equal(g.object.position.y, 0.1);
  const next = preview.show({ ...foot, type: "clinic", a: 1 }, 0xff3344);
  assert.equal(g.object, next.object);
  frame(0.02, () => assert.ok(next.object.rotation.z > 0), next);
  assert.equal(next.object.rotation.z, 0);
  assert.equal(original.transparent, false);
  preview.dispose();
  assert.equal(scene.children.length, 0);
});
test("reduced motion keeps audio and skips visual impulses", () => {
  const { root, cam, scene, frame, fx, events } = setup(true);
  fx.placed([foot]);
  fx.attach("one", root, foot);
  frame(0.02, () => assert.equal(cam.position.y, 0));
  assert.equal(events.length, 1);
  assert.equal(scene.children.length, 0);
});
test("shader installation is reversible and shares a single clock", () => {
  const m = new T.MeshStandardMaterial(),
    before = m.onBeforeCompile;
  const undo = animateMaterial(m, "windows");
  const shader = {
    uniforms: {},
    vertexShader: "#include <begin_vertex>",
    fragmentShader: "#include <emissivemap_fragment>",
  };
  m.onBeforeCompile(shader);
  skyMotion(8, 0.25);
  assert.equal(shader.uniforms.uCityDusk.value, 0.75);
  assert.match(shader.fragmentShader, /vCityLight/);
  undo();
  assert.equal(m.onBeforeCompile, before);
});

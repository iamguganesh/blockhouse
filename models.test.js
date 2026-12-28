import test from "node:test";
import assert from "node:assert/strict";
import { ITEMS } from "./src/config.js";
import { make } from "./src/sim.js";
import {
  model,
  person,
  gesture,
  serviceVehicle,
  transitVehicle,
} from "./src/models.js";
import { motorwayTrim } from "./src/details.js";

function check(root, label) {
  root.updateMatrixWorld(true);
  let meshes = 0;
  root.traverse((m) => {
    if (!m.isMesh) return;
    meshes++;
    assert.ok(m.matrixWorld.elements.every(Number.isFinite), label);
    const { position, normal } = m.geometry.attributes;
    assert.ok(
      position.count > 2 && position.array.every(Number.isFinite),
      label,
    );
    assert.ok(normal.array.every(Number.isFinite), label);
  });
  assert.ok(meshes, label);
}

test("all placeable models have finite geometry and transforms", () => {
  for (const t of Object.keys(ITEMS))
    check(
      model(
        make(
          t,
          0,
          0,
          0,
          ["road", "path", "fence"].includes(t) ? 12 : undefined,
        ),
      ),
      t,
    );
});
test("fleet and two highway trim batches have finite geometry", () => {
  for (const t of ["firehouse", "security", "clinic", "waste"])
    check(serviceVehicle(t), t);
  for (const t of ["bus", "rail", "metro"])
    check(transitVehicle(t, 0xffdc42), t);
  for (const truck of [false, true]) check(motorwayTrim(truck), "highway");
});
test("residents grow across life stages and share geometry without sharing poses", () => {
  const cast = [8, 16, 25, 65].map((age) => person(3, age));
  for (const p of cast) check(p, "resident");
  assert.equal(new Set(cast.map((m) => m.userData.ageBand)).size, 4);
  assert.ok(
    cast[0].scale.y < cast[1].scale.y && cast[1].scale.y < cast[2].scale.y,
  );
  const a = cast[2],
    b = person(3, 25);
  assert.equal(
    a.children[3].children[0].geometry,
    b.children[3].children[0].geometry,
  );
  assert.notEqual(a.userData.knees[0], b.userData.knees[0]);
  gesture(a, { id: 3, activity: "Talking", seat: true }, null, 1, false);
  gesture(b, { id: 3, activity: "Walking", plan: "Jogging" }, null, 1, true);
  assert.ok(a.userData.knees.every((m) => m.rotation.x > 1.4));
  assert.notEqual(
    b.userData.knees[0].rotation.x,
    b.userData.knees[1].rotation.x,
  );
  assert.ok(b.userData.elbows[0].rotation.x < -1);
});

import { passenger, fleetStyles } from "./src/fleet.js";
import { growZones } from "./src/zone.js";
import { addFloor } from "./src/sim.js";
test("each passenger body shares a mesh with its own repeats and fits a parking bay", () => {
  const geometry = new Set();
  for (let i = 0; i < fleetStyles.length; i++) {
    const m = passenger(i);
    check(m, fleetStyles[i]);
    assert.equal(m.geometry, passenger(i + fleetStyles.length).geometry);
    geometry.add(m.geometry);
    m.geometry.computeBoundingBox();
    const { min, max } = m.geometry.boundingBox;
    assert.ok(min.z >= -1.06 && max.z <= 1.06 && min.x >= -0.6 && max.x <= 0.6);
  }
  assert.equal(geometry.size, 12);
});
test("new streets avoid duplicate neighbors and roofs survive floor upgrades", () => {
  const state = {
    objects: [],
    zones: [
      {
        kind: "house",
        plots: Array.from({ length: 14 }, (_, i) => [6 * i, 0]),
      },
    ],
  };
  const styles = [];
  while (state.zones.length) {
    const o = growZones(state, 5);
    assert.ok(!styles.slice(-3).includes(o.style));
    styles.push(o.style);
  }
  for (let style = 2; style <= 6; style++) {
    const o = make("flat", 0, 0);
    o.style = style;
    check(model(o), "house " + style);
    addFloor(o);
    o.units[1].quality = 3;
    check(model(o), "upgraded " + style);
  }
});

test("new wardrobe and headwear reuse geometry and retain independent poses", () => {
  for (let id = 0; id < 12; id++) {
    const a = person(id, 28),
      b = person(id, 28);
    gesture(a, { id, activity: "Walking" }, null, 0.8, true);
    check(a, "outfit " + id);
    for (const k of ["top", "head"]) {
      assert.equal(a.userData[k].geometry, b.userData[k].geometry);
      assert.notEqual(a.userData[k], b.userData[k]);
    }
  }
});

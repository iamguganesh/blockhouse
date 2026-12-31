import test from "node:test";
import assert from "node:assert/strict";
import { ITEMS } from "./src/config.js";
import { make } from "./src/sim.js";
import {
  model,
  batch,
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

import { Box3, Scene } from "three";
import { highwayTraffic } from "./src/highway.js";
import { fresh } from "./src/sim.js";
test("one-cell houses fit their gardens and keep compact roofs across four depths", () => {
  const yards = new Set();
  for (const lotD of [1, 3, 5, 7])
    for (let style = 0; style < 7; style++) {
      const o = Object.assign(make("flat", style * 2, 0), {
        lotW: 1,
        lotD,
        style,
      });
      const root = model(o);
      check(root, "narrow home");
      root.traverse((m) => {
        if (m.name.endsWith("garden")) yards.add(m.name);
      });
      const bounds = new Box3().setFromObject(root, true);
      assert.ok(bounds.min.x >= o.x - 0.501 && bounds.max.x <= o.x + 0.501);
      assert.ok(
        bounds.min.z >= -lotD / 2 - 0.001 && bounds.max.z <= lotD / 2 + 0.001,
      );
      const shell = new Box3().setFromObject(
        root.getObjectByName("Cottage"),
        true,
      );
      assert.ok(shell.max.z - shell.min.z < 2);
      addFloor(o);
      assert.ok(
        new Box3().setFromObject(model(o), true).max.y > bounds.max.y + 0.5,
      );
    }
  assert.equal(yards.size, 2);
});
test("lamp lenses survive reduced detail and signal caps follow the crossing phase", () => {
  const lamp = model(make("lamp", 0, 0)).getObjectByName("Streetlight lens");
  assert.ok(lamp.userData.essential);
  const scene = new Scene(),
    update = highwayTraffic(scene),
    s = fresh();
  s.objects.push(Object.assign(make("road", 0, -20, 0, 30), { signal: 0 }));
  const net = update.rebuild(s.objects);
  const light = net.lights[0];
  for (const stage of ["green", "amber", "red"]) {
    light.stage = stage;
    update(s, 0);
    const lit = [];
    scene.traverse((m) => {
      if (m.name.startsWith("Signal ") && m.visible)
        lit.push([m.name, m.count]);
    });
    assert.deepEqual(lit, [["Signal " + stage, 4]]);
  }
});

test("work clothes share geometry per role and preserve the resident rig", () => {
  const profile = { name: "Maya Roy" };
  const casual = person(5, 28, profile);
  const tops = new Set([casual.userData.top.geometry]);
  for (const role of ["factory", "farm", "store", "company"]) {
    const worker = person(5, 28, profile, role);
    assert.equal(worker.userData.uniform, role);
    assert.equal(worker.children.length, casual.children.length);
    assert.equal(
      worker.userData.top.geometry,
      person(5, 28, profile, role).userData.top.geometry,
    );
    tops.add(worker.userData.top.geometry);
    gesture(
      worker,
      { id: 5, activity: "Working", plan: "Working" },
      null,
      1,
      false,
    );
    check(worker, role);
  }
  assert.equal(tops.size, 5);
  assert.notEqual(
    casual.userData.head.geometry,
    person(5, 28, { name: "Dev Roy" }).userData.head.geometry,
  );
});

test("landscaped prefabs leave the curb clear and stay inside their lot", () => {
  for (const [type, w, name] of [["flat",3,"Detached garden"],["flat",7,"Detached garden"],["factory",7,"Loading yard"],["company",5,"Office plaza"],["flat",7,"Apartment court"]]) {
    const o = {...make(type,0,0),lotW:w,lotD:7};
    if(name==="Apartment court") o.roomsPerFloor=5;
    const g=model(o);
    assert.ok(g.getObjectByName(name));
    const bounds=new Box3().setFromObject(g,true);
    assert.ok(bounds.min.x>=-w/2-0.1 && bounds.max.x<=w/2+0.1 &&
      bounds.min.z>=-3.6 && bounds.max.z<=3.6, type+JSON.stringify(bounds));
  }
});

import { shops } from "./src/shops.js";
test("each storefront shares its geometry and stays within the retail rendering budget", () => {
  for (const spec of shops) {
    const build = () => batch(model({...make("store",0,0),...spec}));
    const group = build();
    check(group,spec.special);
    let draws = 0, triangles = 0;
    group.traverse(m => {
      if (!m.isMesh) return;
      draws++;
      triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) *
        (m.count || 1) / 3;
    });
    const detail = g => {
      let result;
      g.traverse(m => { if (m.userData.small) result = m.geometry; });
      return result;
    };
    assert.ok(detail(group));
    assert.equal(detail(group),detail(build()));
    assert.ok(draws <= 4 && triangles < 1800, spec.special);
  }
});

import { officeStyle } from "./src/skyline.js";
test("six-metre office rows use several material families", () => {
  const styles = new Set();
  for (let x = -30; x <= 30; x += 6) {
    styles.add(officeStyle(x, 0));
    check(model({...make("company",x,0),lotW:5,lotD:7}), "office");
  }
  assert.ok(styles.size >= 4);
});

test("both new skyline profiles render on old and upgraded buildings",()=>{
  for(const level of [1,3]) {
    check(model({...make("company",4,3),level,architecture:"Twin towers"}),"twin offices");
    check(model({...make("flat",0,0),roomsPerFloor:5,floors:4,level,architecture:"Sky gardens"}),"planted apartments");
  }
});

import {landmarkModel} from "./src/landmarks.js";
import {Group} from "three";
test("landmark exteriors share two meshes per design and stay inside the lot",()=>{
  for(const type of ["flat","company"]){
    let height=0;
    for(const level of [1,2,3]){
      const a=new Group(),b=new Group(),o={type,floors:6,level};
      landmarkModel(o,a);
      landmarkModel(o,b);
      check(a,type);
      assert.equal(a.children.length,2);
      a.children.forEach((m,i)=>assert.equal(m.geometry,b.children[i].geometry));
      const box=new Box3().setFromObject(a);
      assert.ok(box.min.x>=-3 && box.min.z>=-3 && box.max.x<=3 && box.max.z<=3);
      assert.ok(box.max.y>height);
      height=box.max.y;
    }
  }
});

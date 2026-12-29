import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "three";
import { gradeLots } from "./src/grading.js";
import { model } from "./src/models.js";
import { make } from "./src/sim.js";
import { height } from "./src/config.js";
test("graded pad follows the slope after rotation and disappears on demolition",()=>{
  const scene=new Scene(), grade=gradeLots(scene,null);
  const o={...make("flat",3,8,0.67),lotW:5,lotD:7};
  const root=model(o);
  root.userData.owner=o;
  grade([root]);
  const mesh=scene.children[0], geo=mesh.geometry, p=geo.attributes.position;
  for(let i=2;i<p.count;i+=3)
    assert.ok(Math.abs(p.getY(i)-height(p.getX(i),p.getZ(i))+0.025)<0.001);
  grade([root]);
  assert.equal(mesh.geometry,geo);
  grade([]);
  assert.equal(mesh.visible,false);
});

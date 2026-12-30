import test from "node:test";
import assert from "node:assert/strict";
import {Scene} from "three";
import {createCity,make,normalize} from "./src/sim.js";
import {canPave,paverArea,pavingLayer,snapPaver,tileAtPoint} from "./src/pavers.js";
import {box2} from "./src/config.js";

test("single tiles line up with a rotated curb, and adjacent tiles share edges",()=>{
  const s=createCity(),r=make("road",8,-22,0.45,16);
  s.objects.push(r);
  const q=snapPaver(s,{x:9,z:-20},0);
  assert.equal(q.a,r.a);
  const offset=(q.x-r.x)*Math.sin(q.a)+(q.z-r.z)*Math.cos(q.a);
  assert.ok(Math.abs(offset-box2(r).d/2-.5)<1e-6);
  assert.ok(canPave(s,q));
  s.pavers=[q];
  assert.ok(!canPave(s,q));
  const next=snapPaver(s,{x:q.x+.93,z:q.z-.5},0);
  assert.ok(canPave(s,next));
  assert.ok(Math.abs(Math.hypot(next.x-q.x,next.z-q.z)-1)<1e-6);
  assert.equal(tileAtPoint(s.pavers,q),q);
});

test("yard paving persists separately from the home, protects roads and water, and limits fills",()=>{
  const s=createCity(),p={x:9,z:-22,a:0};
  s.objects.push(make("flat",9,-22),make("road",5,-22,Math.PI/2,14));
  assert.ok(canPave(s,p));
  assert.ok(!canPave(s,{...p,x:5}));
  assert.ok(!canPave(s,{...p,x:1000}));
  assert.ok(!canPave(s,p,[[{...p,lift:0}]]));
  assert.equal(paverArea(p,{x:42,z:-4}).length,0);
  s.pavers=paverArea(p,{x:12,z:-25}).map(q=>({...q,finish:"Brick"}));
  const copy=normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(copy.pavers,s.pavers);
  const scene=new Scene(),render=pavingLayer(scene);
  render(copy);
  const mesh=scene.getObjectByName("Paving tiles");
  assert.equal(mesh.count,16*11);
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  render({...copy,pavers:[]});
  assert.equal(scene.children.length,0);
});

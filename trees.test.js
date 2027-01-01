import test from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { tree, treeSeason, woodland } from "./src/trees.js";
import { indexPlants } from "./src/viewBudget.js";

test("woodland draws in two batches, clears whole trees and keeps original roots",()=>{
  const roots=Array.from({length:12},(_,i)=>[i,0,1]);
  const stands=woodland(roots,()=>0,true);
  assert.equal(stands.length,2);
  let triangles=0;
  for (const stand of stands) {
    const {m,spots}=stand;
    triangles+=m.geometry.attributes.position.count/3*m.count;
    assert.ok(spots.every(r=>roots.includes(r)));
    const select=indexPlants(stand);
    const view={intersectsSphere:()=>true,intersectsBox:()=>true};
    select(view,new Set([spots[0]]),false);
    assert.equal(m.count,spots.length-1);
    select(view,new Set(),false);
    assert.equal(m.count,spots.length);
  }
  assert.ok(triangles<170*roots.length);
});

test("trees reuse one mesh geometry per variant and only foliage changes season",()=>{
  const g=new Group();
  for (const pine of [false,true]) {
    const m=tree(g,2,2,pine);
    assert.equal(m.geometry,tree(g,2,2,pine).geometry);
    const {color,position,normal,uv}=m.geometry.attributes;
    for (const a of [position,normal,color,uv]) assert.ok(a.array.every(Number.isFinite));
    const spring=color.array.slice();
    treeSeason(3);
    assert.deepEqual(color.array.slice(0,18),spring.slice(0,18));
    assert.notDeepEqual(spring,color.array);
    treeSeason(0);
    assert.deepEqual(spring,color.array);
  }
  assert.equal(g.children.length,4);
});

import { make } from "./src/sim.js";
import { model, batch } from "./src/models.js";
test("built-in trees stay within compact gardens and larger lots after batching",()=>{
  for (const [type,lotW,lotD,roomsPerFloor] of [
    ["flat",1,7],["flat",3,5],["flat",5,7],["flat",7,7,5],["company",5,5],
  ]) {
    const root=model({...make(type,0,0),lotW,lotD,roomsPerFloor});
    const trees=[];
    root.traverse(m=>{if(m.name==="Garden tree") trees.push(m);});
    assert.ok(trees.length>0);
    for (const t of trees) {
      const r=t.scale.x*t.geometry.userData.radius;
      assert.ok(Math.abs(t.position.x)+r<=lotW/2);
      assert.ok(Math.abs(t.position.z)+r<=lotD/2);
    }
    const draws=[];
    batch(root).traverse(m=>{if(m.geometry===trees[0].geometry) draws.push(m);});
    assert.equal(draws.length,1);
    assert.equal(draws[0].count||1,trees.length);
  }
});

test("distant trees keep their placement and restore close geometry",()=>{
  const woods=Array.from({length:12},(_,i)=>[i,0,1]);
  for(const stand of woodland(woods,()=>0,true)){
    const {m}=stand, detail=m.geometry;
    stand.setDistant(true);
    assert.ok((m.geometry.index ?? m.geometry.attributes.position).count<=60);
    assert.deepEqual(m.instanceMatrix.array,stand.source);
    stand.setDistant(false);
    assert.equal(m.geometry,detail);
    assert.equal(m.castShadow,true);
  }
});

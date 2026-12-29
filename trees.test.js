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
    const {color,position,normal}=m.geometry.attributes;
    for (const a of [position,normal,color]) assert.ok(a.array.every(Number.isFinite));
    const spring=color.array.slice();
    treeSeason(3);
    assert.deepEqual(color.array.slice(0,18),spring.slice(0,18));
    assert.notDeepEqual(spring,color.array);
    treeSeason(0);
    assert.deepEqual(spring,color.array);
  }
  assert.equal(g.children.length,4);
});

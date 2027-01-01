import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {regionalBlocks} from "./src/panorama.js";
import {layerColor} from "./src/planning.js";
import {avenues,plantingSites} from "./src/avenues.js";
import {streetlights} from "./src/streetlights.js";
import {roadProfiles} from "./src/roadmesh.js";
import {make,fresh} from "./src/sim.js";
import {layout} from "./src/junctions.js";
import {dist} from "./src/roads.js";
import {tiles,size} from "./src/land.js";

test("the visual skyline sits beyond every playable district",()=>{
  const edge=Math.min(...tiles.map(t=>t.z-size/2));
  assert.deepEqual(regionalBlocks(),regionalBlocks());
  for(const block of regionalBlocks()){
    assert.ok(block.every(Number.isFinite));
    assert.ok(block[2]+block[5]/2<edge);
  }
});
test("street trees avoid actual junctions, ramps and lamps and leave sand roads bare",()=>{
  const s=fresh(), road=make("road",0,-15,Math.PI/2,72);
  const cross=make("road",0,-20,0,72);
  s.objects.push(cross,road);
  const net=layout(s.objects), profiles=roadProfiles(s.objects);
  const fixtures=streetlights(s.objects);
  const plants=plantingSites(s.objects,fixtures,net,profiles);
  assert.ok(plants.length>4);
  for(const p of plants){
    assert.ok(net.ramps.every(path=>path.every(q=>dist(q,p)>=2.6)));
    assert.ok(net.lights.every(j=>dist(j,p)>=3.6));
    assert.ok(fixtures.every(l=>dist(l,p)>=1.85));
    assert.ok(Math.min(Math.abs(p.x),Math.abs(p.z+20))>1.1);
  }
  const scene=new T.Scene(),update=avenues(scene);
  update(plants);
  assert.equal(scene.children[0].children.length,3);
  update([]);
  assert.equal(scene.children[0].children.length,0);
  cross.surface="sand";road.surface="gravel";
  assert.equal(plantingSites(s.objects,fixtures,net,profiles).length,0);
});
test("3D planning colours reflect road capacity, outages, air and jobs",()=>{
  const road={type:"road",cond:100};
  assert.equal(new Set([30,75,125].map(load=>layerColor("Traffic",{...road,load}))).size,3);
  assert.equal(layerColor("Traffic",{...road,highway:true}),undefined);
  assert.equal(layerColor("Districts",road),undefined);
  assert.equal(layerColor("Utilities",{type:"flat",cond:100,missing:["Power"]}),"#ff6454");
  assert.equal(layerColor("Air",{units:[],environment:{air:11}}),"#ff634a");
  assert.equal(layerColor("Jobs",{jobs:2,cond:100,connected:true}),"#69e9be");
});

import {cityWindow} from "./src/viewBudget.js";
test("a thousand buildings share one overview batch and restore detail on zoom",()=>{
  const scene=new T.Scene(), window=cityWindow(scene,()=>({w:5,d:5}));
  const box=new T.BoxGeometry(4,10,4),mat=new T.MeshBasicMaterial();
  const roots=Array.from({length:1024},(_,i)=>{
    const g=new T.Group(), m=new T.Mesh(box,mat);
    const x=i%32*6,z=Math.floor(i/32)*6;
    g.userData.owner=make("company",x,z);
    g.position.set(x,0,z);
    const pad=new T.Group();
    g.add(pad);pad.add(m);m.position.y=5;
    return g;
  });
  const all=new T.Box3(new T.Vector3(-20,-20,-20),new T.Vector3(220,40,220));
  assert.equal(window(roots,all,6),1024*9);
  const blocks=scene.children[0];
  assert.equal(blocks.instanceMatrix.updateRanges[0].count,blocks.count*16);
  assert.equal(blocks.instanceColor.updateRanges[0].count,blocks.count*3);
  assert.equal(scene.children.length,1);
  assert.ok(roots.every(r=>!r.visible && r.userData.overview));
  const street=new T.Box3(new T.Vector3(-5,-1,-5),new T.Vector3(10,20,10));
  assert.equal(window(roots,street,24),0);
  assert.ok(roots[0].visible && !roots[1023].visible);
  assert.ok(!scene.children[0].visible);
  window(roots,all,24);
  assert.ok(roots.every(r=>r.visible && !r.userData.overview));
});

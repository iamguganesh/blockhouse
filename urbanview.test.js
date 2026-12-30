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

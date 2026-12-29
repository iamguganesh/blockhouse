import test from "node:test";
import assert from "node:assert/strict";
import { streetlights,patterns } from "./src/streetlights.js";
import { make } from "./src/sim.js";
import { box2 } from "./src/config.js";

test("spacing spans a reverse join, both widths and every lamp faces the street",()=>{
  for(const wide of [true,false]){
    const roads=[make("road",10,0,0,20),make("road",40,0,Math.PI,40)];
    roads.forEach(r=>r.wide=wide);
    const lamps=streetlights(roads,patterns[0]);
    assert.equal(lamps.length,6);
    for(const o of lamps){
      assert.ok(Math.abs(o.x-o.at)<1e-6);
      assert.ok(Math.abs(Math.abs(o.z)-box2(roads[0]).d/2+0.14)<1e-6);
      assert.ok(o.z*Math.cos(o.a)<0);
    }
    assert.deepEqual(streetlights(roads,patterns[1]).map(l=>Math.round(l.at)),[5,25,45,15,35,55]);
    assert.equal(streetlights(roads,patterns[2]).length,3);
  }
});
test("bend edits resample the full arc without retaining old fixtures",()=>{
  const a=make("road",0,0,0,30), b=make("road",15,15,-Math.PI/2,30);
  const lamps=streetlights([a,b],patterns[2]);
  assert.equal(lamps.length,3);
  assert.ok(lamps[1].at<30 && lamps[1].at>28);
  assert.ok(Math.abs(Math.sin(lamps[1].a))>0.5);
  assert.equal(streetlights([a],patterns[2]).length,2);
  assert.deepEqual(streetlights([]),[]);
});

import { lightRoads } from "./src/streetlights.js";
import { roadProfiles, pavement, roadWeather } from "./src/roadmesh.js";
test("road lighting crosses a join and rain dries gradually without rebuilding pavement",()=>{
  const a=make("road",0,0,0,10),b=make("road",10,0,0,10);
  const profiles=roadProfiles([a,b]);
  lightRoads(profiles,streetlights([a,b],patterns[0],profiles));
  for(const road of [a,b]){
    const m=pavement(road,profiles.get(road));
    const {position,street}=m.geometry.attributes;
    assert.equal(street.count,position.count);
    assert.ok(street.array.every(Number.isFinite));
    assert.ok(Array.from({length:street.count},(_,i)=>street.getZ(i)).some(v=>v>0.7));
    const shader={uniforms:{},vertexShader:"",fragmentShader:""};
    m.material.onBeforeCompile(shader);
    roadWeather("Rain",0,12,10);
    const {value}=shader.uniforms.roadSky;
    assert.ok(value.y>0.95);
    roadWeather("Clear",1,1,11);
    assert.ok(value.y>0.8 && value.y<0.95);
  }
});

test("round drainage covers stay on the carriageway and share the street draw",()=>{
  for(const wide of [false,true]) {
    const r={...make("road",3,2,0.7,24),wide};
    const mesh=pavement(r,{});
    const {position,street}=mesh.geometry.attributes;
    const first=position.count-2*(16*3+20);
    assert.equal(street.count,position.count);
    assert.ok(position.array.every(Number.isFinite));
    for(let i=first;i<position.count;i++){
      const z=Math.abs(position.getZ(i));
      assert.ok(z>(wide?1.5:0.5) && z<(wide?2.2:1.1));
    }
  }
});

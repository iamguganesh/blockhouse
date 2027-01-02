import test from "node:test";
import assert from "node:assert/strict";
import {make,fresh,normalize} from "./src/sim.js";
import {planRamp,endIssue,rampSnap,foundation,reserved} from "./src/flyover.js";
import {demolish,demolitionPlan} from "./src/demolition.js";
import {pavement,roadProfiles} from "./src/roadmesh.js";

const wide=x=>({...make("road",x,0,Math.PI/2,50),wide:true,cond:100});
const ramp=()=>({...make("road",0,0,0,48),wide:true,controlled:true,flyover:true,surface:"express",cond:100});

test("flyovers snap to four lanes and reject narrow terminals and supports",()=>{
  const roads=[wide(-24),wide(0),wide(24)];
  assert.equal(endIssue(roads,rampSnap(roads,{x:-23,z:1})),"");
  assert.equal(planRamp(ramp(),roads).median,true);
  for(const road of roads){
    road.wide=false;
    assert.match(planRamp(ramp(),roads).reason,/four-lane/);
    road.wide=true;
  }
  assert.match(planRamp({...ramp(),len:30},roads).reason,/32/);
});

test("the median needs two full cells clear of crossings and tolls",()=>{
  const mid=wide(2), roads=[wide(-24),mid,wide(24)];
  mid.len=3.9;
  assert.match(planRamp(ramp(),roads).reason,/two full/);
  mid.len=4;
  assert.equal(planRamp(ramp(),roads).pierAt,2);
  mid.signal=0;
  assert.match(planRamp(ramp(),roads).reason,/crossing/);
  delete mid.signal;
  mid.toll={offset:1};
  assert.match(planRamp(ramp(),roads).reason,/toll/);
});

test("open ground needs a 4 by 2 m footprint, protected after construction",()=>{
  const span=ramp(), roads=[wide(-24),wide(24)];
  Object.assign(span,planRamp(span,roads));
  assert.equal(span.median,false);
  assert.deepEqual(foundation(span),{x:0,z:0,a:0,lotW:4,lotD:2});
  const path=make("path",1,0,Math.PI/2,10);
  assert.match(planRamp(span,[...roads,path]).reason,/Clear/);
  assert.ok(reserved([span],path));
  path.x=6;
  assert.ok(!reserved([span],path));
});

test("saved flyover protects its connecting streets until removed",()=>{
  const s=fresh(), roads=[wide(-24),wide(1),wide(24)],span=ramp();
  Object.assign(span,planRamp(span,roads));
  s.objects.push(...roads,span);
  const copy=normalize(JSON.parse(JSON.stringify(s))).objects.find(o=>o.flyover);
  assert.equal(copy.pierAt,1);
  const mesh=pavement(copy,roadProfiles([copy]).get(copy));
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  for(const r of roads) assert.match(demolitionPlan(s,r).reason,/flyover/);
  assert.ok(demolish(s,span,demolitionPlan(s,span)));
  for(const r of roads) assert.ok(!demolitionPlan(s,r).reason);
});

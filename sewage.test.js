import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "three";
import { createCity, make, normalize, accrue } from "./src/sim.js";
import { settle } from "./src/life.js";
import { assess } from "./src/wellbeing.js";
import { sewage } from "./src/sewage.js";
import { sewerView } from "./src/sewerView.js";

function city(){
  const s=createCity(), road=make("road",0,-31,Math.PI/2,40);
  const h=make("flat",4,-31),pump=make("sewer",-4,-34);
  h.units[0].locals=4;
  s.objects.push(road,h,make("water",4,-19),make("solar",-4,-19));
  settle(s);
  return {s,h,pump,road};
}
test("sewage accumulates once per hour, reduces satisfaction and clears with a connected pump",()=>{
  const {s,h,pump,road}=city();
  const score=assess(s);
  for(let i=0;i<10;i++){s.clock=i;accrue(s);accrue(s);}
  assert.equal(h.backlog,160);
  assert.ok(assess(s)<score);
  assert.equal(normalize(JSON.parse(JSON.stringify(s))).sewage.backlog,160);
  s.objects.push(pump);
  settle(s);
  assert.equal(pump.drainId,road.id);
  s.clock++;
  accrue(s);
  assert.equal(h.odor,0);
  assert.equal(s.sewage.backlog,0);
  assert.ok(pump.used>0);
  assert.equal(assess(s),score);
  road.cond=0;
  settle(s);
  assert.equal(pump.capacity,0);
  assert.equal(s.sewage.exported,0);
});
test("rain and houses share finite pipes and capacity is local to one district",()=>{
  const {s,h,pump}=city();
  s.objects.push(pump);
  s.weather="Rain";
  settle(s);
  assert.ok(s.sewage.runoff>0);
  h.population=500;
  sewage(s,true);
  assert.equal(pump.used,pump.capacity);
  assert.ok(h.backlog>0);
  pump.level=2;
  sewage(s,true);
  assert.equal(h.backlog,0);
  pump.drainId="elsewhere";
  sewage(s,true);
  assert.equal(pump.used,0);
  assert.ok(h.backlog>0);
  const scene=new Scene(), view=sewerView(scene);
  view(s.objects);
  assert.equal(scene.children.length,1);
  view(null);
  assert.equal(scene.children.length,0);
});

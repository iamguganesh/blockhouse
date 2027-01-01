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

import { drainAt } from "./src/grid.js";
import { pumpReport } from "./src/sewage.js";
test("pump preview, service, standby, backlog and repairs agree with the district", () => {
  const {s,h,pump,road}=city();
  const id=drainAt(s,pump);
  assert.equal(id,road.id);
  assert.equal(drainAt(s,{x:10,z:-34}),undefined);
  assert.match(pumpReport(s,pump,undefined,true).title,/No sewer/);
  assert.match(pumpReport(s,pump,id,true).detail,/384 \/ 36,000/);
  const second=make("sewer",-4,-27);
  s.objects.push(pump,second);
  settle(s);
  assert.match(pumpReport(s,pump,id).title,/Pumping/);
  assert.match(pumpReport(s,second,id).title,/Standby/);
  const scene=new Scene(), view=sewerView(scene);
  view(s.objects);
  view.flow(1);
  assert.deepEqual(scene.children[0].children.map(m=>m.visible),[true,false]);
  pump.cond=0;
  settle(s);
  assert.match(pumpReport(s,pump,id).title,/Out of service/);
  h.population=0;
  sewage(s);
  assert.match(pumpReport(s,second,id).title,/No wastewater/);
  h.population=500;
  sewage(s,true);
  assert.match(pumpReport(s,second,id).title,/overloaded/);
  h.population=4;
  second.level=3;
  sewage(s);
  assert.match(pumpReport(s,second,id).title,/Clearing/);
});

import { schedule, serviceStep } from "./src/dispatch.js";
import { roofStatus } from "./src/roofStatus.js";

test("a tanker collects a backup once and returns to its station",()=>{
  const {s,h,pump}=city();
  h.z=-20;
  s.objects.push(pump);
  settle(s);
  h.backlog=500;
  schedule(s);
  schedule(s);
  assert.equal(s.trips.filter(t=>t.kind==="tanker").length,1);
  serviceStep(s,45);
  assert.equal(pump.hauled,500);
  assert.equal(pump.rounds,1);
  assert.equal(h.backlog,0);
});

test("pump odour affects nearby lots and roof warnings follow current service",()=>{
  const {s,h,pump}=city();
  pump.x=4;
  pump.z=-36;
  s.objects.push(pump);
  settle(s);
  assert.ok(h.pumpOdor>0 && h.landValue<h.baseLandValue);
  assert.deepEqual(roofStatus({...h,satisfaction:10,missing:["Power","Water"]}),
    ["sad","smell","water","power"]);
  pump.z=-44;
  settle(s);
  assert.equal(h.pumpOdor,0);
  assert.equal(h.landValue,h.baseLandValue);
  assert.deepEqual(roofStatus({...h,satisfaction:85,missing:[]}),["happy"]);
});

test("legacy outlets drain off-map without river penalties and tankers finish stored pickups",()=>{
  const {s,h,pump}=city();
  const full=s.objects.find(o=>o.type==="water").capacity;
  s.riverPollution=80;
  s.riverTreatment=true;
  pump.outfall=true;
  h.pickupTank=96;
  h.waterRisk=true;
  s.objects.push(pump);
  const saved=normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(saved.riverPollution,undefined);
  assert.equal(saved.riverTreatment,undefined);
  const station=saved.objects.find(o=>o.type==="sewer");
  const home=saved.objects.find(o=>o.id===h.id);
  assert.equal(station.outfall,undefined);
  assert.equal(home.waterRisk,undefined);
  for(let i=0;i<12;i++){saved.clock=i;accrue(saved);}
  assert.equal(saved.sewage.discharge,0);
  assert.equal(saved.sewage.exported,384);
  assert.equal(saved.objects.find(o=>o.type==="water").capacity,full);
  assert.equal(saved.sewage.stored,96);
  schedule(saved);
  serviceStep(saved,60);
  assert.equal(station.hauled,96);
  assert.equal(home.pickupTank,0);
});

import { demand } from "./src/sim.js";
test("road access survives a power failure and a distant frontage",()=>{
  const {s,h,road}=city();
  h.x=6.9;
  s.objects.find(o=>o.type==="solar").cond=0;
  settle(s);
  assert.equal(h.roadConnected,true);
  assert.equal(h.connected,false);
  assert.deepEqual(h.missing,["Power"]);
  assert.ok(h.supplies.water.received>0);
  assert.ok(!demand(s,h,h.units[0]).why.includes("No road link to town"));
  road.cond=0;
  settle(s);
  assert.equal(h.roadConnected,false);
  assert.ok(h.missing.includes("Road to highway"));
});

test("industrial neighbours coexist but homes need a quiet setback",()=>{
  const {s,h}=city();
  const plant=s.objects.find(o=>o.type==="solar");
  const factory=make("factory",-4,-30);
  s.objects.push(factory);
  settle(s);
  assess(s);
  assert.match(h.noiseConflict,/Factory/);
  assert.ok(h.satisfaction<40);
  assert.equal(demand(s,h,h.units[0]).chance,0);
  factory.z=-18;
  plant.x=4;
  plant.z=-25;
  settle(s);
  assert.match(h.noiseConflict,/Solar/);
  plant.z=-19;
  settle(s);
  assert.equal(h.noiseConflict,"");
  assert.ok(factory.connected && plant.attached);
  assert.ok(assess(s)>=40);
});

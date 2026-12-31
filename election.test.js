import test from "node:test";
import assert from "node:assert/strict";
import {pollsOpen, voterCount, startElection, resultCard} from "./src/election.js";

function city(day=30) {
  return {day,objects:[{type:"flat",x:0,z:0,connected:true,cond:100,units:[
    {occupied:true,family:[{age:17},{age:18,mood:0},{age:75,mood:-50}]}
  ]}]};
}

test("only adults vote and a tie requires improvements",()=>{
  const s=city();
  assert.deepEqual(voterCount(s),{eligible:2,estimated:0});
  const r=startElection(s);
  assert.equal(r.approve,1);
  assert.match(resultCard(r),/50% approval.*Needs improvement/);
});

test("voting on day 30 is optional and cannot repeat after reload",()=>{
  const s=city(29);
  assert.equal(startElection(s),undefined);
  s.day++;
  const first=startElection(s);
  const restored=JSON.parse(JSON.stringify(s));
  assert.equal(startElection(restored),undefined);
  restored.day=31;
  assert.equal(pollsOpen(restored),false);
  assert.deepEqual(restored.election,first);
  restored.day=60;
  restored.objects[0].clinic=true;
  assert.equal(startElection(restored).approve,2);
  assert.match(resultCard(restored.election),/City approved/);
});

test("missing utilities affect votes and recommendations",()=>{
  const s=city();
  s.objects[0].connected=false;
  const r=startElection(s);
  assert.equal(r.approve,0);
  assert.deepEqual(r.priorities,["water","power"]);
});

test("empty cities keep the poll open, locals are estimated citywide",()=>{
  const s=city();
  s.objects[0].units=[];
  assert.equal(startElection(s),undefined);
  assert.ok(pollsOpen(s));
  s.objects[0].units=Array.from({length:100},()=>({locals:1}));
  s.objects.push({abandoned:true,units:[{locals:200}]});
  const r=startElection(s);
  assert.equal(r.eligible,62);
  assert.equal(r.estimated,62);
  assert.equal(r.approve,38);
});

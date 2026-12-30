import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "./fixture.js";
import { make } from "./src/sim.js";
import { maintain, repairPrice } from "./src/economy.js";
import { people, routines, settle, walk, resolveVisits } from "./src/life.js";
import { advanceErrand } from "./src/errands.js";

test("Maintenance respects reserve, switches, private lots and repair rates",()=>{
  const s=fresh();
  s.economy={capital:0};
  const road=make("road",0,0,0,10), pump=make("sewer",5,5);
  s.objects.push(road,pump);
  road.cond=0;
  pump.cond=s.objects[0].cond=50;
  const fee=repairPrice(road);
  s.money=fee+500;
  maintain(s);
  assert.equal(s.money,500);
  assert.equal(road.cond,100);
  assert.equal(s.economy.capital,fee);
  s.money=3000;
  s.maintenance.services=false;
  maintain(s);
  assert.equal(pump.cond,50);
  s.maintenance.services=true;
  maintain(s);
  const paid=s.money;
  maintain(s);
  assert.equal(s.money,paid);
  assert.equal(pump.cond,100);
  assert.equal(s.objects[0].cond,50);
});

function commute() {
  const s=fresh(), job=make("company",45,-3);
  s.objects.push(job);
  settle(s);
  const p=people(s)[0];
  Object.assign(p,{job:job.id,age:31,health:99});
  s.clock=8;
  routines(s);
  return {s,p,job};
}
test("Commuter books a taxi, waits for capacity and a clear curb, then reaches work",()=>{
  const {s,p,job}=commute();
  const c=p.shopCar;
  assert.ok(c.cab);
  assert.equal(p.dest,job.id);
  walk(p,100);
  const ride=(dt,others=[])=>advanceErrand(p,dt,{lights:[]},[c,...others],[]);
  ride(0.2);
  assert.equal(p.activity,"Waiting for a cab");
  ride(2,Array.from({length:4},()=>({cab:true,x:80,z:0})));
  assert.ok(c.queued);
  ride(2,[{x:c.x,z:c.z}]);
  assert.ok(c.queued);
  ride(2);
  assert.equal(p.activity,"In a cab");
  ride(10);
  walk(p,100);
  resolveVisits(s);
  assert.equal(p.cabTrips,1);
  assert.equal(p.activity,"Working");
});
test("Removing a road retires the old cab path",()=>{
  const {s,p}=commute();
  s.objects.find(o=>o.type==="road").cond=0;
  routines(s);
  assert.ok(!p.shopCar);
});

import { errandPlanner } from "./src/errands.js";
import { facility } from "./src/life.js";
test("A booked cab takes the parallel street when its direct lane is backed up",()=>{
  const home=make("flat",0,-3), office=make("company",60,-3);
  const streets=[home,office,make("road",30,0,0,66),make("road",30,8,0,66),
    ...[10,50].map(x=>make("road",x,4,Math.PI/2,8))];
  const door=o=>facility(o).entrance;
  const plan=traffic=>errandPlanner(streets,(a,b)=>[b,a],door,traffic)(door(home),home,office,true);
  const queue=[20,24,28,32].map(x=>({x,z:.53,v:0,angle:Math.PI/2}));
  assert.ok(plan([]).car.route.points.every(p=>p.z<2));
  assert.ok(plan(queue).car.route.points.some(p=>p.z>7));
});

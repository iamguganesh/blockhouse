import test from "node:test";
import assert from "node:assert/strict";
import { createCity, make, normalize } from "./src/sim.js";
import { settle, facility } from "./src/life.js";
import { book } from "./src/commerce.js";
import { sewage } from "./src/sewage.js";
import { regionalHour, switchTown, shareServices, foundingCost } from "./src/region.js";
import { errandPlanner } from "./src/errands.js";

function town() {
  const a=createCity();
  a.peak=100;
  const h=make("flat",4,-31);
  h.units[0].locals=5;
  a.objects.push(make("road",0,-31,Math.PI/2,40),h,
    make("water",4,-19),make("solar",-4,-19));
  settle(a);
  return a;
}
test("founding, revisiting and saving a pair preserves the original town",()=>{
  assert.equal(switchTown(createCity()),null);
  const s=town(), start=s.money;
  const b=switchTown(s);
  assert.equal(s.money,start);
  assert.equal(b.neighbour.money,start-foundingCost);
  b.clock=24;
  regionalHour(b);
  assert.equal(b.neighbour.day,2);
  const back=normalize(JSON.parse(JSON.stringify(switchTown(b))));
  assert.ok(!back.neighbour.neighbour);
  assert.equal(back.objects[1].id,s.objects[1].id);
  assert.equal(back.neighbour.east,true);
});
test("shared power uses surplus, commuters fill idle jobs, factories sell once",()=>{
  const s=town();
  const b=switchTown(s);
  b.objects.push(make("road",0,-31,Math.PI/2,40));
  const mill=make("factory",4,-30);
  b.objects.push(mill);
  settle(b);
  assert.equal(mill.connected,false);
  shareServices(b,true);
  assert.ok(mill.connected);
  const shop=make("store",-4,-26);
  shop.staff=1;
  b.neighbour.objects.push(shop);
  settle(b.neighbour);
  book(b.neighbour,shop).customers=5;
  mill.stock=8;
  b.clock=18;
  regionalHour(b);
  assert.ok(mill.visitingStaff>0);
  assert.equal(mill.visitingStaff,b.neighbour.commuters);
  assert.equal(b.shipped,5);
  assert.equal(mill.stock,0);
  const money=b.money;
  regionalHour(b);
  assert.equal(b.money,money);
  shareServices(b,false);
  assert.equal(mill.connected,false);
});
test("two hours without drainage flood a street until runoff recedes",()=>{
  const s=town(),road=s.objects[1];
  s.weather="Rain";
  sewage(s,true);
  assert.equal(road.flooded,false);
  sewage(s,true);
  assert.ok(road.flooded);
  s.weather="Clear";
  sewage(s,true);
  assert.equal(road.flooded,false);
});
test("private drivers avoid a directional queue and switch routes on changing street loads",()=>{
  const home=make("flat",0,-3),work=make("company",60,-3), main=make("road",30,0,0,66);
  const roads=[home,work,main,make("road",30,8,0,66),
    ...[10,50].map(x=>make("road",x,4,Math.PI/2,8))];
  const door=o=>facility(o).entrance;
  const viaSide=traffic=>errandPlanner(roads,(a,b)=>[b,a],door,traffic)(door(home),home,work,false,true).car.route.points.some(p=>p.z>7);
  assert.equal(viaSide([]),false);
  const queue=[20,24,28,32].map(x=>({x,z:.53,v:0,angle:Math.PI/2}));
  assert.ok(viaSide(queue));
  assert.ok(!viaSide(queue.map(c=>({...c,angle:-c.angle}))));
  main.load=200;
  assert.ok(viaSide([]));
});

import { serviceStep } from "./src/dispatch.js";
import { serviceVehicle } from "./src/models.js";
import { staffing } from "./src/civic.js";
import { routines } from "./src/life.js";
import { payday } from "./src/banking.js";

function commuterPair(){
  const a=town(),b=switchTown(a);
  const o=a.objects.find(o=>o.units);
  const u=o.units[0];
  delete u.locals;
  u.occupied=true;
  u.family=[{name:"Anu",id:3,age:31,health:100,relations:{},mood:0}];
  const office=make("company",4,-30);
  b.objects.push(office,make("road",0,-31,Math.PI/2,40),
    make("water",4,-19),make("solar",-4,-19));
  settle(b.neighbour);
  settle(b);
  b.clock=5;
  regionalHour(b);
  return {b,o,u,p:u.family[0],office};
}
test("a named commuter travels, keeps one job across saves and takes home net pay",()=>{
  const {b,u,p,office}=commuterPair();
  assert.equal(p.regionalJob?.id,office.id);
  assert.equal(office.visitingStaff,1);
  assert.equal(b.neighbour.census.employed,1);
  assert.equal(b.neighbour.census.seeking,0);
  assert.equal(b.trips[0].to,office.id);
  assert.ok(serviceVehicle("commuter").children.length>10);
  serviceStep(b,100);
  assert.equal(b.trips.length,0);
  b.clock=12;
  regionalHour(b);
  routines(b.neighbour);
  assert.equal(p.activity,"Regional commute");
  const back=normalize(JSON.parse(JSON.stringify(switchTown(b))));
  back.clock=16;
  regionalHour(back);
  assert.equal(back.trips[0].riders[0].id,p.id);
  assert.equal(back.trips[0].to,back.objects.find(o=>o.units).id);
  payday(b.neighbour);
  assert.equal(u.account.income,110);
  assert.equal(p.shiftPay,undefined);
});
test("losing a regional job releases the worker and vacancy",()=>{
  const {b,p,office}=commuterPair();
  const a=b.neighbour;
  const local=make("company",4,-24);
  a.objects.push(local);
  settle(a);
  staffing(a,[p],true);
  assert.equal(p.job,undefined);
  office.cond=0;
  b.clock=6;
  regionalHour(b);
  assert.equal(p.regionalJob,undefined);
  assert.equal(office.visitingStaff,0);
  assert.equal(a.census.seeking,1);
  staffing(a,[p],true);
  assert.equal(p.job,local.id);
});

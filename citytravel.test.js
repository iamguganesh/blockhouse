import test from "node:test";
import assert from "node:assert/strict";
import {make, fresh} from "./src/sim.js";
import {turnAway} from "./src/detour.js";
import {atDistance} from "./src/roads.js";
import {advanceErrand} from "./src/errands.js";
import {people, settle, walk, routines, resolveVisits, facility} from "./src/life.js";

const road=(x,z,len,vertical=false)=>make("road",x,z,vertical?Math.PI/2:0,len);
const loop=[road(6,0,44),road(0,6,12,true),road(8,12,16),road(16,6,12,true)];
test("blocked eastbound car turns around the block and rejoins its destination lane",()=>{
  const c={x:-4,z:0.53,angle:Math.PI/2,v:0,s:6,drop:[],
    route:{points:[{x:-10,z:0.53},{x:26,z:0.53}],len:36}};
  const j={x:0,z:0};
  assert.ok(!turnAway(c,j,[loop[0]],[]));
  assert.ok(turnAway(c,j,loop,[]));
  assert.ok(atDistance(c.route.points,9).z>3);
  const rider={shopCar:c};
  for(let i=0;i<500 && rider.shopCar;i++) advanceErrand(rider,0.05,{lights:[]},[c],[]);
  assert.ok(c.done);
  assert.ok(Math.abs(c.x-26)<0.01);
  assert.ok(Math.abs(c.z-0.53)<0.01);
});

test("a child can travel to a distant school and earn credit on arrival",()=>{
  const s=fresh(), home=make("flat",-27,-5), school=make("school",27,-5);
  home.units[0].occupied=true;
  s.objects.push(home,school,road(0,0,68));
  settle(s);
  const p=people(s)[0];
  Object.assign(p,{age:11,health:100,dest:home.id,...facility(home).entrance});
  s.clock=8;s.weather="Clear";
  settle(s); routines(s);
  assert.equal(p.campus,school.id);
  assert.ok(p.shopCar?.schoolBus);
  walk(p,100);
  for(let i=0;i<500 && p.shopCar;i++) advanceErrand(p,0.05,{lights:[]},[p.shopCar],[]);
  assert.equal(p.schoolRides,1);
  walk(p,100);
  resolveVisits(s);
  assert.equal(p.classes,1);
  s.clock=15;
  routines(s);
  assert.ok(p.shopCar?.schoolBus);
  assert.equal(p.dest,home.id);
});

import {control} from "./src/junctions.js";
import {cover} from "./src/intersection.js";
test("a long exit queue triggers a turn while the driver is still at the line",()=>{
  const j={x:0,z:0,arms:[0,1,2,3].map(i=>({a:i*Math.PI/2,main:i%2===0}))};
  const c={x:-4,z:0.53,angle:Math.PI/2,v:0,s:6,drop:[],
    route:{points:[{x:-10,z:0.53},{x:26,z:0.53}],len:36}};
  const cars=[c,{x:4,z:0.53,v:0,angle:Math.PI/2}];
  cover([j],[],loop);
  const rider={shopCar:c};
  let turned=false;
  for(let i=0;i<600 && rider.shopCar;i++){
    control(j,cars,0.05);
    advanceErrand(rider,0.05,{lights:[j]},cars,[]);
    if(c.z>6) turned=true;
  }
  assert.ok(turned && c.done);
});

test("a distant clinic accepts a sick pupil and care happens after the drive",()=>{
  const s=fresh(), home=make("flat",-30,-5), clinic=make("clinic",30,-5);
  home.units[0].occupied=true;
  s.objects.push(home,clinic,road(0,0,70));
  settle(s);
  const p=people(s)[0];
  Object.assign(p,{age:11,health:65,dest:home.id,...facility(home).entrance});
  s.clock=9;s.weather="Clear";
  settle(s); routines(s);
  assert.ok(home.clinic);
  assert.equal(p.dest,clinic.id);
  assert.ok(p.shopCar && !p.shopCar.schoolBus);
  assert.equal(p.health,65);
  walk(p,100);
  for(let i=0;i<500 && p.shopCar;i++) advanceErrand(p,0.05,{lights:[]},[p.shopCar],[]);
  walk(p,100);
  resolveVisits(s);
  assert.equal(p.health,77);
});

test("driver backs out once and waits for the stationary blocker on a single road",()=>{
  const j={x:0,z:0,arms:[0,1,2,3].map(i=>({a:i*Math.PI/2,main:i%2===0}))};
  const c={x:-1.4,z:0,angle:Math.PI/2,v:0,s:8.6,drop:[],
    route:{points:[{x:-10,z:0},{x:26,z:0}],len:36}};
  const cars=[c,{x:0,z:-1.4,angle:0,v:0}];
  cover([j],[],[loop[0]]);
  const rider={shopCar:c};
  let reversals=0,backing=false;
  for(let i=0;i<500;i++) {
    const before=c.x;
    control(j,cars,0.05);
    advanceErrand(rider,0.05,{lights:[j]},cars,[]);
    if (c.x<before-0.001 && !backing) reversals++;
    backing=c.x<before-0.001;
  }
  assert.equal(reversals,1);
  assert.ok(c.x< -3);
  cars.pop();
  for(let i=0;i<300 && rider.shopCar;i++) {
    control(j,cars,0.05);
    advanceErrand(rider,0.05,{lights:[j]},cars,[]);
  }
  assert.ok(c.done);
});

import { watch,entryGap } from "./src/intersection.js";
test("a waiting driver retries when a previously unavailable detour opens",()=>{
  const c={x:-4,z:.53,angle:Math.PI/2,v:0,s:6,
    route:{points:[{x:-10,z:.53},{x:26,z:.53}],len:36}};
  const block={x:3.4,z:.53,angle:c.angle,v:0};
  const j={x:0,z:0,streets:[loop[0]]};
  for(let i=0;i<130;i++){
    if(i===65){
      assert.equal(c.route.points.length,2);
      j.streets=loop;
    }
    watch(j,[c,block],.1);
    entryGap(j,c,4,1,0);
    if(c.route.points.length>2) break;
  }
  assert.ok(atDistance(c.route.points,9).z>3);
});

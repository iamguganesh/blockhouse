import test from "node:test";
import assert from "node:assert/strict";
import { createCity,make } from "./src/sim.js";
import { settle } from "./src/life.js";
import { streetEvent,streetHour,curbBins,closureGap } from "./src/streetLife.js";
import { drive } from "./src/traffic.js";

test("joined strokes share one bin and legacy waste survives relayout",()=>{
  const s={objects:[make("road",-6,0,0,12),make("road",6,0,0,12),
    {...make("bin",2,2),waste:3},{...make("bin",-1,4),waste:7}]};
  curbBins(s);
  const bin=s.objects.at(-1);
  assert.equal(s.objects.length,3);
  assert.equal(bin.waste,10);
  curbBins(s);
  assert.equal(s.objects.at(-1),bin);
  s.objects=[bin];
  curbBins(s);
  assert.equal(s.pendingLitter,10);
  s.objects.push(make("road",0,0,0,12));
  curbBins(s);
  assert.equal(s.objects.at(-1).waste,10);
});

test("street incidents expire and leave highway access intact",()=>{
  const s=createCity(),road=make("road",0,-16,-Math.PI/2,70);
  const home=make("flat",-4,-30);
  home.roadId=road.id;
  s.objects.push(road,home,make("water",4,-40),make("solar",-4,-40));
  Object.assign(s,{day:2,clock:18});
  settle(s);
  assert.ok(home.connected);
  streetHour(s);
  settle(s);
  assert.ok(home.roadConnected);
  assert.deepEqual(home.missing,["Power"]);
  s.clock=23;
  assert.equal(streetEvent(s).kind,"outage");
  Object.assign(s,{day:3,clock:0});
  streetHour(s);
  settle(s);
  assert.ok(home.connected);
  Object.assign(s,{day:3,clock:10});
  streetHour(s);
  assert.equal(closureGap(streetEvent(s).road,{x:0,z:-17},0,1),0);
  assert.equal(closureGap(road,{x:0,z:-17},0,-1),Infinity);
  s.clock=12;
  assert.equal(streetEvent(s).kind,"works");
  s.clock=16;
  streetHour(s);
  assert.equal(streetEvent(s),undefined);
  Object.assign(s,{day:4,clock:16});
  streetHour(s);
  assert.equal(streetEvent(s).kind,"fair");
  s.clock+=2;
  streetHour(s);
  s.objects.push({...make("security",5,-20),cond:100});
  Object.assign(s,{day:5,clock:20});
  streetHour(s);
  assert.equal(streetEvent(s).officer,s.objects.at(-1).id);
  s.clock+=2;
  assert.match(streetHour(s),/investigation complete/);
});

test("a delayed arrival cannot lock a distant parking lot",()=>{
  const road={junctions:[],departure:[{x:0,z:0},{x:0,z:6}]};
  const a={road,lot:1,x:0,z:0,bay:{x:0,z:0},scale:1,angle:0,status:"Parked"};
  const b={...a,lot:2,x:45,status:"Arriving",pause:3};
  drive({clock:8,objects:[],weather:"Clear",vehicles:{a,b}},.5);
  assert.equal(a.status,"Leaving");
  assert.ok(a.z>0);
});

import {lifeDay,meetFriends} from "./src/stories.js";
test("a friend visit relieves isolation",()=>{
  const a={id:1,name:"Ana",age:30,mood:0},b={id:2,name:"Ria"};
  const s={day:2,objects:[{units:[{occupied:true,family:[a]}]}]};
  lifeDay(s);
  s.day=4;
  lifeDay(s);
  assert.ok(a.lonely);
  a.meetup={day:4,friend:2,place:"park"};
  meetFriends(a,b,{id:"park"},4,16);
  assert.equal(a.lonely,false);
  assert.equal(a.mood,0);
});

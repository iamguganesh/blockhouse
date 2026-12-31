import test from "node:test";
import assert from "node:assert/strict";
import { control, stopGap } from "./src/junctions.js";
import { watch, cover, reverseIfNeeded } from "./src/intersection.js";
import { advanceErrand } from "./src/errands.js";
import { make } from "./src/sim.js";
import { box2, unlocks } from "./src/config.js";
import { requirement } from "./src/progression.js";
import { dist } from "./src/roads.js";

const junction=()=>({x:0,z:0,arms:[0,1,2,3].map(i=>({a:i*Math.PI/2,main:i%2===0}))});
function car(x,z,vertical=false) {
  const points=vertical?[{x,z:-12},{x,z:12}]:[{x:-12,z},{x:12,z}];
  return {x,z,v:0,angle:vertical?0:Math.PI/2,s:12+(vertical?z:x),
    route:{points,len:24},drop:[]};
}

test("post fits a single square, stronger station covers farther and responds to ambulances",()=>{
  assert.deepEqual(box2({type:"trafficPost"}),{w:1,d:1});
  assert.equal(requirement({type:"trafficPost"}),0);
  assert.equal(requirement(unlocks.find(o=>o.type==="trafficHQ")),500);
  const small={...make("trafficPost",0,8),cond:100};
  const large={...make("trafficHQ",0,22),cond:100};
  const a=junction(), b=junction(), c=junction();
  cover([a],[small]);
  cover([b],[small,large]);
  cover([c],[{...small,z:9},{...large,cond:0}]);
  assert.equal(a.officer,small);
  assert.equal(b.officer,large);
  assert.equal(c.officer,null);
  const queue=[car(-4,0),car(-7,0),{...car(0,-6,true),kind:"clinic"}];
  for(const j of [a,b,c]) control(j,queue,2);
  assert.equal(b.stage,"amber");
  assert.equal(a.stage,"green");
  assert.equal(c.stage,"green");
});

test("two drivers cannot enter together and a blocked exit keeps green traffic outside",()=>{
  const j=junction(), net={lights:[j]};
  const first=car(-4,0.54), other={...car(4,-0.54),angle:-Math.PI/2,route:null};
  const queue=car(4.5,0.54);
  control(j,[first,queue],0.05);
  assert.ok(stopGap(net,first,1,0)<1);
  control(j,[first,other],0.05);
  assert.equal(stopGap(net,first,1,0),Infinity);
  assert.ok(stopGap(net,other,-1,0)<1);
});

test("already blocked crossing backs out along the lane then both trips finish",()=>{
  for(const type of [null,"trafficPost","trafficHQ"]) {
    const j=junction(), net={lights:[j]};
    if(type) cover([j],[{...make(type,4,4),cond:100}]);
    const a=car(-1.40,0), b=car(0,-1.40,true);
    const people=[{shopCar:a},{shopCar:b}];
    let reverse=0;
    for(let i=1;i<=500 && !(a.done && b.done);i++) {
      control(j,[a,b],0.05);
      const prev=[a.s,b.s];
      for(const p of people) advanceErrand(p,0.05,net,[a,b],[]);
      if(!reverse && (a.s<prev[0] || b.s<prev[1])) reverse=i*0.05;
      assert.ok(dist(a,b)>1.4);
    }
    assert.ok(reverse>0 && reverse<({trafficHQ:1.2,trafficPost:1.8}[type]||3.3));
    assert.ok(a.done && b.done);
  }
});

test("reverse checks rear clearance and never backs onto ramps",()=>{
  for (const ramp of [false,true]) {
    const a=car(-1.5,0), b=car(0,-1.5,true), j=junction();
    const cars=[a,b];
    if (ramp) a.onRamp=true;
    else cars.push({...car(-3.55,0),route:null});
    b.route=null;
    for(let i=0;i<100;i++) {
      watch(j,cars,0.05);
      assert.equal(reverseIfNeeded(a,0.05,cars),false);
    }
  }
});

test("a packed approach makes space from the back without despawning cars",()=>{
  const j=junction(), net={lights:[j]};
  cover([j],[{...make("trafficPost",4,3),cond:100}]);
  const cars=[car(-1.4,0),car(0,-1.4,true),car(-3.72,0),car(0,-3.72,true)];
  const riders=cars.map(shopCar=>({shopCar}));
  let tailBacked=false;
  for(let i=0;i<900 && cars.some(c=>!c.done);i++) {
    control(j,cars,0.05);
    for(const rider of riders) advanceErrand(rider,0.05,net,cars,[]);
    if(cars[2].x< -4 || cars[3].z< -4) tailBacked=true;
    assert.ok(dist(cars[0],cars[2])>1.94 || cars[0].done);
    assert.ok(dist(cars[1],cars[3])>1.94 || cars[1].done);
  }
  assert.ok(tailBacked);
  assert.ok(cars.every(c=>c.done));
});

test("a lone driver at the stop line clears its own detector",()=>{
  const j=junction(),driver=car(-3.26,0),net={lights:[j]};
  control(j,[driver],.05);
  assert.equal(stopGap(net,driver,1,0),Infinity);
  const other=car(-4,0);
  assert.equal(stopGap(net,other,1,0)<Infinity,true);
});

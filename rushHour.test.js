import test from "node:test";
import assert from "node:assert/strict";
import {Group} from "three";
import {fresh,make} from "./src/sim.js";
import {layout,spawn,step} from "./src/junctions.js";
import {trafficDemand,regionalFlow,fleetLimit,shiftRoster} from "./src/rushHour.js";
import {neighbourhoodWalkers} from "./src/neighbours.js";
import {speedFactor,roadLoads} from "./src/streets.js";
import {capitalCost} from "./src/economy.js";
import {serviceMap} from "./src/roads.js";

test("a full day has two motorway peaks, quieter nights and a bounded fleet",()=>{
  const net=layout(fresh().objects),cars=spawn(net.h,trafficDemand(0,800).target);
  const spare=Array.from({length:fleetLimit-cars.length},(_,i)=>i+cars.length);
  const counts=[];
  for(let i=0;i<2400;i++){
    regionalFlow(net.h,cars,trafficDemand(i/100,800).target,spare);
    step(net,cars,.1);
    if(i%100===0){
      counts.push(cars.length);
      assert.equal(new Set([...cars.map(c=>c.id),...spare]).size,fleetLimit);
      assert.equal(cars.length+spare.length,fleetLimit);
    }
  }
  assert.ok(counts[8]>counts[12]*1.25 && counts[17]>counts[12]*1.25);
  assert.ok(counts[3]<counts[12]/2);
  assert.ok(trafficDemand(8).interval<trafficDemand(12).interval);
});
test("motorway demand changes preserve trips on ramps and in passing lanes",()=>{
  const h=fresh().objects[0],cars=spawn(h).slice(0,4),spare=[];
  for(const c of cars) c.x=h.x+c.side*(h.len/2-1);
  cars[0].route={};
  cars[1].shift={target:3};
  regionalFlow(h,cars,0,spare);
  assert.deepEqual(cars.map(c=>c.id),[0,1]);
});
test("highway lanes reward through travel until congestion makes the direct route faster",()=>{
  const a=make("flat",0,-4),b=make("company",90,-4);
  const fast={...make("road",45,7,0,90),wide:true,surface:"express"};
  const roads=[make("road",45,0,0,90),fast,...[1,89].map(x=>make("road",x,3.5,Math.PI/2,7))];
  roadLoads(roads,0,8,1);
  const travel=serviceMap([a,b,...roads]);
  assert.ok(travel(a,b).some(p=>p.z>6));
  fast.load=165;
  assert.ok(travel(a,b).every(p=>p.z<2));
  assert.equal(capitalCost({...fast,x:0,z:0,len:10}),900);
  const net={express:[fast]};
  fast.a=.7;
  assert.equal(speedFactor(net,{...fast,angle:.7+Math.PI/2}),1.3);
  assert.equal(speedFactor(net,{...fast,angle:.7}),1);
  fast.flooded=true;
  assert.equal(speedFactor(net,{...fast,angle:.7+Math.PI/2}),1);
});
test("a visible office draws a car from an offscreen block and sends it home after work",()=>{
  const home={...make("flat",0,-5),population:18,connected:true,marketId:1};
  home.units[0].locals=18;
  const work={...make("company",45,-5),marketId:1,connected:true,localStaff:2,cond:100};
  const s={objects:[home,work,make("road",23,0,0,58)],clock:8,day:2,census:{locals:18}};
  assert.equal(shiftRoster(s.objects).length,2);
  for(const hour of [8,17]){
    const walkers=neighbourhoodWalkers(new Group());
    s.clock=hour;
    walkers.update(s,work,1000,.1,[],true,false,o=>o===work);
    const rider=walkers.riders()[0];
    assert.ok(rider);
    assert.equal(rider.goal,hour===8?work:home);
    assert.ok(rider.shopCar.route.len>30);
  }
  work.marketId=2;
  assert.equal(shiftRoster(s.objects).length,0);
});

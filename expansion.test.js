import test from "node:test";
import assert from "node:assert/strict";
import {fresh} from "./fixture.js";
import {make} from "./src/sim.js";
import {people,settle,routines,walk,resolveVisits} from "./src/life.js";
import {advanceErrand} from "./src/errands.js";
import {infill,footprintsOverlap,frontage,lots} from "./src/frontage.js";

test("A full house fits off-grid between existing homes on a diagonal road",()=>{
  const a=.45, c=Math.cos(a), s=Math.sin(a);
  const local=(u,v)=>({x:c*u+s*v,z:c*v-s*u,a});
  const road=make("road",0,0,a,24);
  const homes=[-3,5].map(u=>({...make("flat",0,0),...local(u,-5),lotW:3.9,lotD:6.4}));
  const fits=b=>![road,...homes].some(o=>footprintsOverlap(b,o));
  const cells=frontage([road],fits).filter(q=>Math.abs(q.x*c-q.z*s-1)<2 && q.a===a);
  assert.equal(lots(cells,false,()=>true,"house").length,0);
  const [[x,z,angle,lotW,lotD,id]]=infill([road],local(1.6,-4),fits);
  assert.equal(id,road.id);
  assert.ok(fits({type:"flat",x,z,a:angle,lotW,lotD}));
  assert.ok(lotW>=3.8 && lotD>=3.8);
  assert.equal(infill([road],local(1,-4),fits,[[local(1,-4)]]).length,0);
  homes[1]={...homes[1],...local(4,-5)};
  const tight=infill([road],local(1,-4),fits)[0];
  assert.ok(tight[3]>=3 && tight[3]<=3.1);
  homes[1]={...homes[1],...local(3.6,-5)};
  assert.equal(infill([road],local(1,-4),fits).length,0);
});

test("An original resident visits an expansion park and takes a cab back after reload",()=>{
  let s=fresh();
  const park=make("park",65,-4);
  s.objects.push(park,...Array.from({length:61},(_,i)=>make("tree",100+i,60)));
  settle(s);
  let p=people(s)[0];
  Object.assign(p,{age:28,health:100});
  s.clock=16+(p.id+s.day)%3;
  s.weather="Clear";
  routines(s);
  assert.equal(p.plan,"Park outing");
  assert.equal(p.dest,park.id);
  const complete=()=>{
    assert.ok(p.shopCar?.cab);
    walk(p,100);
    advanceErrand(p,20,{lights:[]},[p.shopCar],[]);
    walk(p,100);
    resolveVisits(s);
  };
  complete();
  assert.equal(park.visits,1);
  assert.equal(Object.values(s.districtVisits)[0],1);
  s=JSON.parse(JSON.stringify(s));
  p=people(s)[0];
  s.clock=p.until%24+1;
  routines(s);
  assert.equal(p.dest,s.objects[0].id);
  complete();
  assert.equal(p.activity,"Home");
});

test("Compact infill keeps a full house and leaves room for the opposite street",()=>{
  const road=make("road",0,0,0,24);
  const fits=b=>!footprintsOverlap(road,b);
  const at={x:0,z:4};
  const plot=infill([road],at,fits,[],true)[0];
  assert.deepEqual(plot.slice(3,5),[3.8,3.8]);
  assert.ok(infill([road],at,fits)[0][4]>plot[4]);
});

test("Row homes share the street evenly without a leftover strip",()=>{
  const road=make("road",0,0,0,12);
  const cells=frontage([road],()=>true).filter(q=>q.z<0);
  const plots=lots(cells,false,()=>true,"house",true);
  assert.equal(plots.length,3);
  assert.ok(plots.every(p=>p[3]===3.8 && p[5]===road.id));
  assert.equal(new Set(plots.map(p=>p[1])).size,1);
});

test("An occupied home can use a distant bank and keeps its savings",async()=>{
  const {accounts}=await import("./src/banking.js");
  const home=make("flat",0,0),bank={...make("bank",88,0),cond:100};
  const u=home.units[0];
  Object.assign(u,{occupied:true,family:[{id:"owner"}]});
  const s={objects:[home,bank]};
  accounts(s);
  assert.equal(u.account.bank,bank.id);
  u.account.savings=50;
  bank.cond=0;
  accounts(s);
  assert.equal(u.account.bank,undefined);
  assert.equal(u.account.savings,50);
});

test("paired infill shares a diagonal gap between two full homes",()=>{
  const a=.42,c=Math.cos(a),s=Math.sin(a);
  const at=(u,v)=>({x:c*u+s*v,z:c*v-s*u,a});
  const street=make("road",0,0,a,22);
  const neighbours=[-5.4,5.4].map(u=>({...make("flat",0,0),...at(u,-5),lotW:4,lotD:7}));
  const clear=b=>![street,...neighbours].some(o=>footprintsOverlap(b,o));
  const plots=infill([street],at(0,-4),clear,[],false,true);
  assert.equal(plots.length,2);
  const homes=plots.map(([x,z,a,lotW,lotD])=>({x,z,a,lotW,lotD,type:"flat"}));
  assert.ok(homes.every(h=>h.lotW>=3 && clear(h)));
  assert.ok(!footprintsOverlap(...homes));
  neighbours[0]={...neighbours[0],...at(-4,-5)};
  assert.equal(infill([street],at(0,-4),clear,[],false,true).length,0);
});

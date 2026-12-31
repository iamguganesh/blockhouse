import test from "node:test";
import assert from "node:assert/strict";
import { neighbourhoodWalkers } from "./src/neighbours.js";
import { make } from "./src/sim.js";
import { facility } from "./src/life.js";
import { Group } from "three";

test("a distant shopper walks back with a bag, one trip per recorded sale", () => {
  const home = {...make("flat",0,-5), population:3,marketId:1,cond:100};
  home.units[0].locals=3;
  const shop = {...make("store",26,-4),marketId:1,cond:100,checkoutStamp:33,unshownSales:0};
  const s={objects:[home,shop,make("road",13,0,0,36)],day:1,clock:9,census:{locals:3}};
  const scene=new Group(), walkers=neighbourhoodWalkers(scene);
  walkers.update(s,home,0,0.1);
  assert.equal(scene.children.length,0);
  shop.unshownSales=1;
  let far=0;
  for(let i=1;i<=500;i++){
    walkers.update(s,home,i*100,0.1);
    if(scene.children.length) far=Math.max(far,scene.children[0].position.x);
  }
  assert.ok(far>25);
  assert.equal(shop.unshownSales,0);
  assert.equal(scene.children.length,1);
  assert.equal(scene.children[0].visible,false);
  assert.equal(scene.children[0].position.x,facility(home).entrance.x);
});

import {zoneDemand} from "./src/zone.js";
test("one shop covers a whole street until capacity or distance requires another",()=>{
  const shop={...make("store",0,0),cond:100,jobs:2};
  const homes=Array.from({length:8},(_,i)=>{
    const home=make("flat",i*6,5);
    home.units[0].locals=5;
    return home;
  });
  const city={objects:[...homes,shop]};
  assert.equal(zoneDemand(city).store,0);
  homes[7].x=55;
  assert.ok(zoneDemand(city).store>0);
  homes[7].x=42;
  homes[0].units[0].locals=55;
  assert.ok(zoneDemand(city).store>0);
});

import { fresh } from "./fixture.js";
import { people, routines, settle } from "./src/life.js";
import { distributeCustomers, shops, shoppingNeed } from "./src/shops.js";

test("a fruit errand passes a closer vegetable store and prefers the nearest fruit seller",()=>{
  const s=fresh();
  const store=(x,special)=>({...make("store",x,-3),special});
  const near=store(14,"Fruit shop"),far=store(22,"Fruit shop");
  s.objects.push(store(6,"Vegetable shop"),far,near);
  settle(s);
  s.clock=9;
  const p=people(s)[0];
  Object.assign(p,{errand:"Fruit shop",errandDay:s.day});
  routines(s);
  assert.equal(p.dest,near.id);
  assert.equal(p.why,"Buying fresh fruit");
});
test("district sales follow specialty and distance without duplicating customers",()=>{
  const fruit={x:65,z:0,special:"Fruit shop"};
  const veg={x:4,z:0,special:"Vegetable shop"};
  const remote={...fruit,x:90};
  const sales=distributeCustomers([{x:0,z:0,units:[{locals:100}]}],
    [remote,fruit,veg],()=>3,"Clear",9);
  assert.equal(sales.get(fruit),5);
  assert.equal(sales.get(veg),5);
  assert.ok(!sales.has(remote));
});

import { advanceErrand } from "./src/errands.js";
import { walk, resolveVisits } from "./src/life.js";
test("a distant fruit purchase takes a car both ways, including after reload",()=>{
  let s=fresh();
  const fruit={...make("store",64,-3),special:"Fruit shop"};
  s.objects.push({...make("store",7,-3),special:"Vegetable shop"},fruit);
  settle(s);
  s.clock=9;
  let p=people(s)[0];
  Object.assign(p,{errand:"Fruit shop",errandDay:s.day});
  routines(s);
  assert.equal(p.dest,fruit.id);
  assert.ok(p.shopCar);
  walk(p,100);
  const net={lights:[]};
  advanceErrand(p,2,net,[p.shopCar],[]);
  assert.ok(p.x>0 && p.x<64);
  resolveVisits(s);
  assert.ok(!fruit.sales);
  s=JSON.parse(JSON.stringify(s));
  p=people(s)[0];
  advanceErrand(p,12,net,[p.shopCar],[]);
  assert.ok(!p.shopCar);
  walk(p,100);
  resolveVisits(s);
  resolveVisits(s);
  assert.equal(s.objects.at(-1).sales,8);
  s.clock=11;
  routines(s);
  assert.equal(p.dest,s.objects[0].id);
  assert.ok(p.shopCar);
  walk(p,100);
  advanceErrand(p,15,net,[p.shopCar],[]);
  walk(p,100);
  resolveVisits(s);
  assert.equal(p.activity,"Home");
});

test("background households can ride to a distant seller and return without another sale",()=>{
  const home = {...make("flat",0,-5), population:3,marketId:1,cond:100};
  home.units[0].locals=3;
  const shop = {...make("store",65,-4),marketId:1,cond:100,checkoutStamp:33,unshownSales:1};
  const s={objects:[home,shop,make("road",33,0,0,78)],day:1,clock:9,census:{locals:3}};
  const scene=new Group(), walkers=neighbourhoodWalkers(scene);
  const cars=new Set();
  for(let i=1;i<=400;i++){
    for (const p of walkers.riders()) {
      cars.add(p.shopCar);
      advanceErrand(p,0.1,{lights:[]},[p.shopCar],[]);
    }
    walkers.update(s,home,i*100,0.1,[],true);
  }
  assert.equal(cars.size,2);
  assert.equal(shop.unshownSales,0);
  assert.equal(scene.children[0].visible,false);
  assert.equal(scene.children[0].position.x,facility(home).entrance.x);
});

test("a walk across the block reaches the requested specialty on the next street",()=>{
  const s=fresh();
  const fruit={...make("store",4,13,Math.PI),special:"Fruit shop"};
  s.objects.push({...make("store",7,-3),special:"Vegetable shop"},
    make("road",3,9,0,32),make("road",12,5.75,Math.PI/2,6.5),fruit);
  settle(s);
  s.clock=9;
  const p=people(s)[0];
  Object.assign(p,{errand:"Fruit shop",errandDay:s.day});
  routines(s);
  assert.equal(p.dest,fruit.id);
  assert.ok(!p.shopCar && p.path.length>0);
  walk(p,100);
  resolveVisits(s);
  assert.equal(p.shopped,s.day);
  assert.equal(fruit.sales,8);
});

test("specialty stores enter the daily rotation and attract matching errands", () => {
  const customer = {id: 12};
  const rotation = shops.map((_, i) => shoppingNeed(customer, i + 1, shops));
  assert.equal(new Set(rotation).size, shops.length);
  for (const spec of shops.slice(6)) {
    const s = fresh(), shop = {...make("store",14,-3), ...spec};
    s.objects.push(make("store",6,-3),shop);
    settle(s);
    s.clock = 9;
    const p = people(s)[0];
    Object.assign(p,{errand:spec.special,errandDay:s.day});
    routines(s);
    assert.equal(p.dest,shop.id);
    assert.equal(p.why,spec.errand);
  }
});

test("a household without a named profile commutes to an active office and comes home",()=>{
  const home={...make("flat",0,-5),population:3,connected:true,marketId:1};
  home.units[0].locals=3;
  const firm={...make("company",20,-4),marketId:1,connected:true,localStaff:1,cond:100};
  const s={objects:[home,firm],day:2,clock:7,census:{locals:3}};
  const walkers=neighbourhoodWalkers(new Group());
  walkers.update(s,home,0,.1);
  assert.equal(walkers.journeys()[0].goal,firm);
  for(let i=1;i<200;i++) walkers.update(s,home,100*i,.1);
  assert.equal(walkers.journeys().length,0);
  s.clock=16;
  walkers.update(s,home,21000,.1);
  assert.equal(walkers.journeys()[0].goal,home);
});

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

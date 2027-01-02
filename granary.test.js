import test from "node:test";
import assert from "node:assert/strict";
import {make,createCity,normalize} from "./src/sim.js";
import {settle} from "./src/life.js";
import {updateHarvest} from "./src/grid.js";
import {tradingHour} from "./src/commerce.js";
import {dispatchExport,schedule,serviceStep,invalidateRoutes} from "./src/dispatch.js";
import {lotForSale,capacity,buyerOrder,exportOffer} from "./src/granary.js";

function block(withStorage=true){
  const s=createCity(),farm=make("farm",4,-30),road=make("road",0,-16,-Math.PI/2,70);
  s.objects.push(road,farm,make("water",4,-40),make("solar",-4,-40));
  const depot=make("granary",-4,-30);
  if(withStorage) s.objects.push(depot);
  settle(s);
  farm.staff=2;
  updateHarvest(s);
  return {s,farm,road,depot};
}
test("a harvest with no orders persists, fills the barn once and supplies winter shops",()=>{
  const {s,farm,depot}=block();
  depot.grain=200;
  farm.growingDays=13; farm.growingKg=390;
  s.clock=10;
  tradingHour(s,10);
  assert.equal(depot.grain,600);
  assert.equal(farm.fieldGrain,20);
  tradingHour(s,10);
  assert.equal(farm.fieldGrain,20);
  const city=normalize(JSON.parse(JSON.stringify(s)));
  const f=city.objects.find(o=>o.type==="farm");
  const store=city.objects.find(o=>o.type==="granary");
  const shop=make("store",-4,-25);
  city.day=301;
  city.objects.push(shop);
  settle(city);
  shop.staff=f.staff=2;
  updateHarvest(city);
  assert.equal(f.harvest,0);
  assert.equal(shop.localShare,1);
  tradingHour(city,10);
  assert.equal(store.grain,596);
  assert.equal(store.trade.deliveries,24);
  assert.equal(store.trade.gross,48);
  tradingHour(city,10);
  assert.equal(store.grain,596);
  assert.equal(f.fieldGrain,0);
  store.largeSilo=true;
  assert.equal(capacity(store),3600);
});
test("buyer drives in empty, pays on pickup, respects reserve and returns to highway once",()=>{
  const {s,depot}=block();
  depot.grain=260;
  s.clock=14;
  schedule(s);
  const truck=s.trips.find(t=>t.grainBuyer);
  assert.ok(truck);
  assert.equal(truck.order,"incoming");
  assert.equal(depot.grain,260);
  for(let i=0;i<1600 && truck.order==="incoming";i++) serviceStep(s,.1);
  assert.equal(truck.order,"outgoing");
  const {kg,rate}=buyerOrder(depot,s.day);
  assert.equal(depot.grain,260-kg);
  assert.equal(depot.trade.pickups,kg);
  assert.equal(depot.trade.gross,kg*rate);
  assert.equal(depot.trade.city,kg*rate);
  assert.ok(depot.trade.city>=1000 && depot.trade.city<=2500);
  for(let i=0;i<1600 && !truck.done;i++) serviceStep(s,.1);
  assert.ok(truck.done);
  depot.sellAll=true;
  schedule(s);
  assert.ok(!s.trips.some(t=>t.grainBuyer));
});
test("lost road or cancelled buyer leaves unsold grain in place",()=>{
  const {s,depot,road}=block();
  depot.grain=580;
  depot.holdGrain=true;
  assert.equal(lotForSale(depot,s.day),0);
  depot.holdGrain=false;
  s.clock=15;
  schedule(s);
  assert.equal(lotForSale(depot,s.day),buyerOrder(depot,s.day).kg);
  s.objects=s.objects.filter(o=>o!==road);
  invalidateRoutes(s);
  assert.equal(depot.grain,580);
  assert.ok(!depot.incoming && !depot.outgoing && !depot.sales);
  assert.ok(!s.trips.some(t=>t.grainBuyer));
});

test("14 productive mornings, winter pause, save and no duplicate harvest",()=>{
  let {s,farm}=block();
  s.clock=10;
  for(let day=1;day<=13;day++){
    s.day=day;
    tradingHour(s,10);
    tradingHour(s,10);
    assert.equal(farm.growingDays,day);
    assert.equal(farm.fieldGrain,0);
  }
  s=normalize(JSON.parse(JSON.stringify(s)));
  farm=s.objects.find(o=>o.type==="farm");
  farm.staff=2;
  s.day=301;
  settle(s);
  updateHarvest(s);
  tradingHour(s,10);
  assert.equal(farm.fieldGrain,0);
  assert.equal(farm.growingDays,13);
  s.day=361;
  updateHarvest(s);
  tradingHour(s,10);
  assert.equal(s.objects.find(o=>o.type==="granary").grain,420);
  assert.equal(farm.growingDays,0);
  assert.equal(farm.trade.output,420);
});
test("export quotes, late deductions, saved in-transit stock and single payout",()=>{
  for(const late of [0,1.25,19]){
    let {s,depot}=block();
    depot.grain=500;
    s.clock=11;
    const start=s.money, offer=exportOffer(depot,s.day);
    assert.ok(offer.gross>=12000);
    assert.equal(dispatchExport(s,depot),undefined);
    assert.ok(dispatchExport(s,depot));
    assert.equal(s.money,start);
    s=normalize(JSON.parse(JSON.stringify(s)));
    depot=s.objects.find(o=>o.type==="granary");
    assert.ok(depot.shipment);
    const stamp=depot.shipment.due+late;
    s.clock=stamp%24;s.day=Math.floor(stamp/24);
    for(let i=0;i<1600 && depot.shipment;i++) serviceStep(s,.1);
    assert.ok(!depot.shipment);
    const penalty=Math.min(offer.gross*.4,Math.ceil(late)*500);
    assert.equal(depot.lastExport.penalty,penalty);
    assert.equal(s.money-start,offer.gross-offer.truck-offer.handling-penalty);
    assert.equal(depot.grain,500-offer.kg);
    if(!late) assert.ok(dispatchExport(s,depot));
  }
});
test("a broken highway route releases the shipment with no payment",()=>{
  const {s,depot,road}=block();
  depot.grain=400;
  const start=s.money;
  assert.equal(dispatchExport(s,depot),undefined);
  s.objects=s.objects.filter(o=>o!==road);
  invalidateRoutes(s);
  assert.ok(!depot.shipment);
  assert.equal(depot.grain,400);
  assert.equal(s.money,start);
});

test("an unstored harvest blocks only its field, survives reloading and cannot be sold",()=>{
  let {s,farm}=block(false);
  farm.growingDays=13; farm.growingKg=390;
  s.clock=10;
  tradingHour(s,10);
  assert.equal(farm.fieldGrain,420);
  assert.equal(capacity(farm),0);
  assert.equal(lotForSale(farm,s.day),0);
  assert.ok(dispatchExport(s,farm));
  s=normalize(JSON.parse(JSON.stringify(s)));
  farm=s.objects.find(o=>o.type==="farm");
  const other=make("farm",4,-19);
  s.objects.push(other,make("granary",90,50));
  settle(s);
  farm.staff=other.staff=2;
  for(let day=2;day<=6;day++){
    s.day=day; updateHarvest(s); tradingHour(s,10);
    assert.equal(farm.harvest,0);
    assert.equal(farm.fieldGrain,420);
    assert.equal(farm.growingDays,0);
    assert.equal(other.growingDays,day-1);
  }
  const depot=make("granary",-4,-30);
  s.objects.push(depot);
  settle(s);
  farm.staff=2;
  updateHarvest(s);
  assert.equal(farm.fieldGrain,0);
  assert.equal(depot.grain,420);
  s.day++;tradingHour(s,10);
  assert.equal(farm.growingDays,1);
});
test("legacy stock remains on the field and old upgrades are refunded once",()=>{
  const {s,farm}=block(false);
  farm.grain=740;farm.largeSilo=true;
  const money=s.money;
  normalize(s);normalize(s);
  assert.equal(s.money,money+600);
  assert.equal(farm.fieldGrain,740);
  assert.equal(farm.grain,undefined);
});

test("shared storage clears only what fits and expansion collects the rest once",()=>{
  const {s,farm,depot}=block();
  const second=make("farm",4,-18);
  second.fieldGrain=380;
  farm.fieldGrain=410;
  s.objects.push(second);
  settle(s);
  assert.equal(depot.grain,600);
  assert.equal(farm.fieldGrain,0);
  assert.equal(second.fieldGrain,190);
  depot.largeSilo=true;
  updateHarvest(s);
  assert.equal(second.fieldGrain,0);
  updateHarvest(s);
  assert.equal(depot.grain,790);
});

test("each field chooses its nearest working depot, spilling only excess into the next",()=>{
  const {s,farm,depot}=block();
  const second=make("farm",4,-8), near=make("granary",-4,-8);
  second.fieldGrain=65;
  s.objects.push(second);
  settle(s);
  assert.equal(depot.grain,65);
  s.objects.push(near);
  settle(s);
  assert.equal(depot.grain,65);
  assert.equal(near.grain||0,0);
  farm.fieldGrain=80;
  second.fieldGrain=140;
  updateHarvest(s);
  assert.equal(depot.grain,145);
  assert.equal(near.grain,140);
  s.objects.reverse();
  second.fieldGrain=500;
  updateHarvest(s);
  assert.equal(near.grain,600);
  assert.equal(depot.grain,185);
  near.grain=0;
  near.cond=0;
  second.fieldGrain=30;
  updateHarvest(s);
  assert.equal(depot.grain,215);
});

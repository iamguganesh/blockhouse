import test from "node:test";
import assert from "node:assert/strict";
import {make,createCity,normalize} from "./src/sim.js";
import {settle} from "./src/life.js";
import {updateHarvest} from "./src/grid.js";
import {tradingHour} from "./src/commerce.js";
import {dispatchExport,schedule,serviceStep,invalidateRoutes} from "./src/dispatch.js";
import {lotForSale,capacity,buyerOrder,exportOffer} from "./src/granary.js";

function block(){
  const s=createCity(),farm=make("farm",4,-30),road=make("road",0,-16,-Math.PI/2,70);
  s.objects.push(road,farm,make("water",4,-40),make("solar",-4,-40));
  settle(s);
  farm.staff=2;
  updateHarvest(s);
  return {s,farm,road};
}
test("a harvest with no orders persists, fills the barn once and supplies winter shops",()=>{
  const {s,farm}=block();
  farm.grain=200;
  farm.growingDays=13; farm.growingKg=390;
  s.clock=10;
  tradingHour(s,10);
  assert.equal(farm.grain,600);
  assert.equal(farm.trade.overflow,20);
  tradingHour(s,10);
  assert.equal(farm.trade.overflow,20);
  const city=normalize(JSON.parse(JSON.stringify(s)));
  const f=city.objects.find(o=>o.type==="farm");
  const shop=make("store",-4,-25);
  city.day=301;
  city.objects.push(shop);
  settle(city);
  shop.staff=f.staff=2;
  updateHarvest(city);
  assert.equal(f.harvest,0);
  assert.equal(shop.localShare,1);
  tradingHour(city,10);
  assert.equal(f.grain,576);
  assert.equal(f.trade.deliveries,24);
  assert.equal(f.trade.gross,48);
  tradingHour(city,10);
  assert.equal(f.grain,576);
  f.largeSilo=true;
  assert.equal(capacity(f),3600);
});
test("buyer drives in empty, pays on pickup, respects reserve and returns to highway once",()=>{
  const {s,farm}=block();
  farm.grain=260;
  s.clock=14;
  schedule(s);
  const truck=s.trips.find(t=>t.grainBuyer);
  assert.ok(truck);
  assert.equal(truck.order,"incoming");
  assert.equal(farm.grain,260);
  for(let i=0;i<1600 && truck.order==="incoming";i++) serviceStep(s,.1);
  assert.equal(truck.order,"outgoing");
  const {kg,rate}=buyerOrder(farm,s.day);
  assert.equal(farm.grain,260-kg);
  assert.equal(farm.trade.pickups,kg);
  assert.equal(farm.trade.gross,kg*rate);
  assert.equal(farm.trade.city,kg*rate);
  assert.ok(farm.trade.city>=1000 && farm.trade.city<=2500);
  for(let i=0;i<1600 && !truck.done;i++) serviceStep(s,.1);
  assert.ok(truck.done);
  farm.sellAll=true;
  schedule(s);
  assert.ok(!s.trips.some(t=>t.grainBuyer));
});
test("lost road or cancelled buyer leaves unsold grain in place",()=>{
  const {s,farm,road}=block();
  farm.grain=580;
  farm.holdGrain=true;
  assert.equal(lotForSale(farm,s.day),0);
  farm.holdGrain=false;
  s.clock=15;
  schedule(s);
  assert.equal(lotForSale(farm,s.day),buyerOrder(farm,s.day).kg);
  s.objects=s.objects.filter(o=>o!==road);
  invalidateRoutes(s);
  assert.equal(farm.grain,580);
  assert.ok(!farm.incoming && !farm.outgoing && !farm.sales);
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
    assert.equal(farm.grain,0);
  }
  s=normalize(JSON.parse(JSON.stringify(s)));
  farm=s.objects.find(o=>o.type==="farm");
  farm.staff=2;
  s.day=301;
  settle(s);
  updateHarvest(s);
  tradingHour(s,10);
  assert.equal(farm.grain,0);
  assert.equal(farm.growingDays,13);
  s.day=361;
  updateHarvest(s);
  tradingHour(s,10);
  assert.equal(farm.grain,420);
  assert.equal(farm.growingDays,0);
  assert.equal(farm.trade.output,420);
});
test("export quotes, late deductions, saved in-transit stock and single payout",()=>{
  for(const late of [0,1.25,19]){
    let {s,farm}=block();
    farm.grain=500;
    s.clock=11;
    const start=s.money, offer=exportOffer(farm,s.day);
    assert.ok(offer.gross>=12000);
    assert.equal(dispatchExport(s,farm),undefined);
    assert.ok(dispatchExport(s,farm));
    assert.equal(s.money,start);
    s=normalize(JSON.parse(JSON.stringify(s)));
    farm=s.objects.find(o=>o.type==="farm");
    assert.ok(farm.shipment);
    const stamp=farm.shipment.due+late;
    s.clock=stamp%24;s.day=Math.floor(stamp/24);
    for(let i=0;i<1600 && farm.shipment;i++) serviceStep(s,.1);
    assert.ok(!farm.shipment);
    const penalty=Math.min(offer.gross*.4,Math.ceil(late)*500);
    assert.equal(farm.lastExport.penalty,penalty);
    assert.equal(s.money-start,offer.gross-offer.truck-offer.handling-penalty);
    assert.equal(farm.grain,500-offer.kg);
    if(!late) assert.ok(dispatchExport(s,farm));
  }
});
test("a broken highway route releases the shipment with no payment",()=>{
  const {s,farm,road}=block();
  farm.grain=400;
  const start=s.money;
  assert.equal(dispatchExport(s,farm),undefined);
  s.objects=s.objects.filter(o=>o!==road);
  invalidateRoutes(s);
  assert.ok(!farm.shipment);
  assert.equal(farm.grain,400);
  assert.equal(s.money,start);
});

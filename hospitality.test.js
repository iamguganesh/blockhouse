import test from "node:test";
import assert from "node:assert/strict";
import { createCity, make } from "./src/sim.js";
import { shops } from "./src/shops.js";
import { journal, purchase, visitorPurchase, occupiedRooms } from "./src/commerce.js";
import { layout, step, spawn } from "./src/junctions.js";
import { visitVenues } from "./src/hospitality.js";

const venue = (special,x,z) => ({...make("store",x,z),special,connected:true,staff:1,jobs:2,cond:100});

test("all shops pay exactly 5% of actual spending, including grouped purchases", () => {
  const s = createCity(), start = s.money;
  s.clock = 10;
  let total = 0;
  for (const spec of shops) {
    const store = venue(spec.special,0,0);
    assert.ok(purchase(s,store,3));
    assert.equal(store.trade.gross,3*spec.spend);
    assert.equal(store.trade.city,3*spec.spend/20);
    total += store.trade.gross;
  }
  assert.equal(journal(s).spending,total);
  assert.ok(Math.abs(s.money-start+s.economy.carry-total/20)<1e-8);
});

test("bookings survive midnight, check out at ten, and stop at six rooms", () => {
  const s = createCity(), hotel = venue("Hotel",0,0);
  s.clock = 14;
  assert.equal(visitorPurchase(s,hotel),false);
  s.clock = 19;
  const start = s.money;
  for (let i=0;i<6;i++) assert.ok(visitorPurchase(s,hotel));
  assert.equal(visitorPurchase(s,hotel),false);
  assert.equal(s.money-start,24);
  assert.equal(hotel.trade.gross,480);
  s.day++;
  s.clock = 9;
  assert.equal(occupiedRooms(s,JSON.parse(JSON.stringify(hotel))),6);
  s.clock = 10;
  assert.equal(occupiedRooms(s,hotel),0);
});

test("one meal per visiting car, skipping closed and disconnected businesses", () => {
  const s = createCity(), a = venue("Restaurant",0,0), b = {...a,id:"b"};
  a.connected = false;
  const car = {s:8, route:{venues:[{venue:a,at:2},{venue:b,at:5}]}};
  s.clock = 18;
  visitVenues(s,car,0);
  assert.equal(b.trade.dinners,1);
  a.connected = true;
  visitVenues(s,car,0);
  assert.ok(!a.trade);
  assert.equal(b.trade.dinners,1);
  s.clock = 22;
  assert.equal(visitorPurchase(s,b),false);
});

test("only shops along the actual highway visitor route receive evening trade", () => {
  const s = createCity(), hotel = venue("Hotel",14,-37);
  const meal = venue("Restaurant",6,-34), remote = venue("Hotel",45,-37);
  s.clock = 19;
  s.objects.push(make("road",10,-37,Math.PI/2,28),hotel,meal,remote);
  const net = layout(s.objects), cars = spawn(net.h);
  for (let i=0;i<800;i++) step(net,cars,0.05,[],s);
  assert.ok(hotel.trade?.bookings>0);
  assert.ok(meal.trade?.dinners>0);
  assert.ok(!remote.trade);
  assert.equal(journal(s).spending,hotel.trade.gross+meal.trade.gross);
});

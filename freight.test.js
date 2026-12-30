import { test } from "node:test";
import assert from "node:assert/strict";
import { createCity, make, accrue, normalize } from "./src/sim.js";
import { layout, spawn, step } from "./src/junctions.js";
import { schedule, serviceStep, invalidateRoutes } from "./src/dispatch.js";
import { settle, route, facility } from "./src/life.js";
import { growZones } from "./src/zone.js";
import { cargoMotion, serviceVehicle, person, gesture } from "./src/models.js";
import { forestIndex } from "./src/forest.js";
function district() {
  const s = createCity(),
    r = make("road", 0, -26, Math.PI / 2, 50),
    f = make("factory", -4, -25, -Math.PI / 2);
  f.roadId = r.id;
  s.objects.push(r, f, make("water", 4, -27), make("solar", 4, -20));
  settle(s);
  f.staff = 2;
  return { s, r, f };
}
test("Freight follows the highway to the mill and exits loaded through moving traffic without duplicate fees", () => {
  const { s, f } = district();
  s.objects.push(make("flat",4,-47,-Math.PI/2));
  const n = layout(s.objects),
    cars = spawn(n.h);
  for (let h = 8; h <= 18; h++) {
    s.clock = h;
    accrue(s);
  }
  assert.equal(f.incoming, 20);
  assert.equal(f.outgoing, 20);
  const cash = s.money;
  for (const order of ["incoming", "outgoing"]) {
    schedule(s);
    schedule(s);
    assert.equal(s.trips.length, 1);
    const t = s.trips[0];
    assert.equal(t.order, order);
    assert.equal(t.quantity, 20);
    assert.ok(order === "incoming" ? t.x < -200 : t.path.at(-1).x > 200);
    const truck = serviceVehicle("freight");
    let handled = false;
    for (let i = 0; i < 1400 && !t.done; i++) {
      step(n, cars, 0.1, s.trips, s);
      n.visitors = cars.filter((c) => c.route);
      n.motorway = cars.filter((c) => !c.route && c.lane === 3);
      serviceStep(s, 0.1, n);
      if (t.wait > 1.2 && t.wait < 1.5) {
        assert.ok(Math.hypot(t.x - f.x, t.z - f.z) < 5);
        cargoMotion(truck, t, f);
        assert.ok(truck.userData.pallets.some((p) => p.position.y > 0.6));
        handled = true;
      }
    }
    assert.ok(handled);
    assert.ok(t.done);
    assert.equal(s.money, cash);
  }
});
test("Freight persists mid-trip and a broken link holds its cargo until reconnection", () => {
  const { s, r, f } = district();
  f.incoming = 12;
  schedule(s);
  serviceStep(s, 5);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  invalidateRoutes(copy);
  assert.equal(copy.trips[0].x, s.trips[0].x);
  r.cond = 0;
  invalidateRoutes(s);
  schedule(s);
  assert.equal(s.trips.length, 0);
  assert.equal(f.incoming, 12);
  r.cond = 100;
  invalidateRoutes(s);
  schedule(s);
  assert.equal(s.trips[0].quantity, 12);
});
test("Shoppers present their card, lift groceries and walk away carrying the bag", () => {
  const m = person(2, 32),
    p = { id: 2, activity: "Shopping", checkout: 0.25 };
  gesture(m, p, null, 0, false);
  const bag = m.userData.tools.bag;
  assert.ok(bag.userData.card.visible);
  assert.ok(!bag.visible);
  p.checkout = 0.7;
  gesture(m, p, null, 1, false);
  assert.ok(!bag.userData.card.visible);
  assert.ok(bag.visible);
  const y = bag.position.y;
  p.activity = "Walking";
  p.carryBag = true;
  gesture(m, p, null, 2, true);
  assert.ok(bag.visible && bag.position.y < y);
  p.carryBag = false;
  gesture(m, p, null, 3, true);
  assert.ok(!bag.visible);
});
test("A wooded frontage develops with a linked street and keeps a walking path to its entrance", () => {
  const s = createCity(),
    r = make("road", -32, -24, 0, 28);
  s.objects.push(r, make("water", -14, -37), make("solar", -14, -44));
  settle(s);
  s.zones = [
    { kind: "house", grid: true, plots: [[-26, -18.2, Math.PI, 15, 7, r.id]] },
  ];
  assert.equal(growZones(s, 10, { house: 100 }), false);
  s.objects.push(make("road", -18, -37.5, Math.PI / 2, 27));
  settle(s);
  const home = growZones(s, 10, { house: 100 });
  assert.ok(home);
  const tree = [-26, -18, 1],
    far = [-35, -14, 1];
  const cleared = forestIndex([tree, far])(s.objects);
  assert.ok(cleared.has(tree) && !cleared.has(far));
  assert.ok(route(s.objects, { x: -31, z: -24 }, facility(home).entrance));
});
test("Trucks clear the ramp with oncoming traffic on a right-angle forest road", () => {
  const s = createCity(),
    f = make("factory", -38, -28);
  s.objects.push(
    make("road", -32, -24, 0, 28),
    make("road", -18, -37.5, Math.PI / 2, 27),
    f,
    make("water", -14, -37),
    make("solar", -14, -44),
  );
  settle(s);
  const n = layout(s.objects),
    cars = spawn(n.h);
  f.incoming = 10;
  f.outgoing = 8;
  for (let run = 0; run < 2; run++) {
    schedule(s);
    const t = s.trips[0];
    for (let i = 0; i < 1200 && !t.done; i++) {
      step(n, cars, 0.1, s.trips, s);
      n.visitors = cars.filter((c) => c.route);
      n.motorway = cars.filter((c) => !c.route && c.lane === 3);
      serviceStep(s, 0.1, n);
    }
    assert.ok(t.done);
  }
});

import {drive,assignCars} from "./src/traffic.js";
test("morning departures, visitors and both freight trips clear a shared feeder",()=>{
  const s=createCity(),r=make('road',0,-26,Math.PI/2,50),f=make("factory",-4,-15,-Math.PI/2),lot=make("parking",5,-30,Math.PI/2);
  f.roadId=r.id;
  s.objects.push(r,f,lot,make("water",4,-15),make("solar",4,-22));
  settle(s);
  lot.cars=[1,2,3,4];assignCars(s);s.clock=16;
  const n=layout(s.objects),cars=spawn(n.h),res=Object.values(s.vehicles);
  n.interval=2;s.trips=[];
  for(let i=0;i<2200;i++){
   if(i===800){assert.ok(res.every(c=>c.status==="Parked"));s.clock=7;f.staff=2;f.incoming=f.outgoing=20;schedule(s)}
   if(i%100===0&&i>800)schedule(s)
   const active=res.filter(c=>['Arriving','Leaving'].includes(c.status));
   step(n,cars,.1,[...s.trips,...active],s);
   n.visitors=cars.filter(c=>c.route);
   n.motorway=cars.filter(c=>!c.route&&c.lane===3);
   serviceStep(s,.1,n);drive(s,.1,n);
  }
  assert.ok(res.every(c=>c.status==="Away"));
  assert.equal(s.trips.length,0);
  assert.equal(f.incoming+f.outgoing,0);
});

import { serviceMap } from "./src/roads.js";
test("Curb stops inside the interchange cannot divert trucks through the median", () => {
  const {s,f} = district();
  const h = s.objects.find(o=>o.highway);
  s.objects.push(make("flat",4,-47,-Math.PI/2));
  const route = serviceMap(s.objects);
  const {ramps} = layout(s.objects);
  for (const [a,b] of [[h,f],[f,h]]) {
    const deck = route(a,b).filter(p=>p.lift!=null);
    assert.ok(deck.length>5);
    assert.ok(ramps.some(r=>r.length===deck.length && deck.every((p,i)=>
      Math.hypot(p.x-r[i].x,p.z-r[i].z,p.lift-r[i].lift)<1e-6)));
  }
});

test("Reopening a save with a median shortcut requeues the cargo exactly once",()=>{
  const {s,f}=district();
  f.incoming=20;
  schedule(s);
  const old=s.trips.find(t=>t.kind==="freight");
  old.path=[old.path[0],{x:0,z:-51},old.path.at(-1)];
  const saved=JSON.parse(JSON.stringify(s));
  const mill=saved.objects.find(o=>o.id===f.id);
  invalidateRoutes(saved);
  invalidateRoutes(saved);
  assert.equal(mill.incoming,20);
  schedule(saved);
  assert.equal(mill.incoming,0);
  assert.equal(saved.trips.filter(t=>t.kind==="freight").length,1);
  assert.ok(saved.trips.find(t=>t.kind==="freight").path.some(p=>p.lift!=null));
});

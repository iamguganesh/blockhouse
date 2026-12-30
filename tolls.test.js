import test from "node:test";
import assert from "node:assert/strict";
import { layout, spawn, step } from "./src/junctions.js";
import { fresh, make, normalize } from "./src/sim.js";
import { balances, closeMonth } from "./src/progress.js";
import { tollSite, collectToll } from "./src/tolls.js";
function simulate(rate) {
  const s = fresh(),
    road = make("road", 10, -37, Math.PI / 2, 28);
  road.toll = { offset: 0, rate };
  s.objects.push(road);
  const net = layout(s.objects),
    cars = spawn(net.h);
  let trips = 0;
  for (let i = 0; i < 1600; i++) {
    const paid = cars.map((c) => c.paid);
    step(net, cars, 0.05, [], s);
    for (const c of cars) if (c.paid && !paid[c.id]) trips++;
  }
  assert.equal(road.toll.count || 0, trips);
  assert.equal(s.money, 48000 + trips * rate);
  return s;
}
test("more expensive tolls reduce arrivals and only actual crossings pay", () => {
  const low = simulate(2),
    high = simulate(10);
  assert.ok(low.objects.at(-1).toll.count > high.objects.at(-1).toll.count);
  assert.ok(high.tollIncome > 0);
  assert.equal(simulate(0).money, 48000);
  const s = normalize(JSON.parse(JSON.stringify(low)));
  const cash = s.money;
  assert.equal(balances(s).tolls, s.tollIncome);
  s.day = 31;
  closeMonth(s);
  assert.equal(s.money, cash - balances(s).upkeep);
  assert.equal(s.statements[0].tolls, low.tollIncome);
  assert.equal(s.objects.at(-1).toll.month, 0);
});
test("one charge across multiple gates, and no installation on an isolated street", () => {
  const s = fresh(),
    road = make("road", 0, 0, 0, 24);
  s.objects.push(road);
  assert.ok(tollSite(layout(s.objects), { x: 0, z: 0, road, along: 0 }));
  road.toll = { rate: 5 };
  const car = {
    route: {
      gates: [
        { at: 3, road },
        { at: 7, road },
      ],
    },
    s: 4,
  };
  collectToll(s, car, 2);
  car.s = 8;
  collectToll(s, car, 4);
  assert.equal(s.tollIncome, 5);
});

test("Only the paid lane animates, once, and reloading does not replay it",async()=>{
  const {paymentAt}=await import("./src/tolls.js");
  const {tollView}=await import("./src/tollView.js");
  const {Group}=await import("three");
  const scene=new Group(), view=tollView(scene);
  const road=make("road",0,0,Math.PI/2,24);
  road.toll={rate:2,offset:0};
  view.rebuild([road]);
  const [left,right]=scene.children[0].children;
  const car={x:-0.6,z:0,s:6,route:{gates:[{road,at:5}]}};
  const city=fresh();
  collectToll(city,car,4);
  view.update(0.6);
  assert.equal(left.children[1].visible,true);
  assert.equal(right.children[1].visible,false);
  assert.equal(paymentAt(road.toll,-1),1);
  collectToll(city,car,4);
  view.update(1);
  assert.equal(left.children[1].visible,false);
  assert.equal(paymentAt(structuredClone(road.toll),-1),0);
  road.toll.rate=0;
  view.rebuild([road]);
  assert.equal(scene.children[0].children.length,0);
});

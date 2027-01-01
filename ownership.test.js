import test from "node:test";
import assert from "node:assert/strict";
import {createCity, make, normalize, occupancy, setRent, announceRent, addFloor, tick} from "./src/sim.js";
import {settle} from "./src/life.js";
import {payday} from "./src/banking.js";
import {develop} from "./src/economy.js";
import {demolitionPlan, demolish, demolishGroup} from "./src/demolition.js";
import {answerOffer, currentOffer, offerHour, buyBack, buybackCost, renovate} from "./src/ownership.js";

function town(cash=1200) {
  const s=createCity(),home=make("flat",0,0);
  const u=home.units[0];
  s.objects.push(home);
  u.occupied=true;
  settle(s);
  Object.assign(home,{connected:true,satisfaction:75});
  Object.assign(s,{day:10,clock:10,nextOfferHour:0});
  Object.assign(u.account,{cash,savings:0});
  offerHour(s,()=>.5);
  return {s,home,u,q:s.homeOffer};
}

test("one timed offer, denial preserves tenancy and expiry rejects stale buttons",()=>{
  const {s,home,u,q}=town();
  const money=s.money;
  assert.equal(currentOffer(s).buyer,u.family[0]);
  assert.equal(q.price,3500);
  offerHour(s);
  assert.equal(s.homeOffer,q);
  assert.ok(answerOffer(s,q,false));
  assert.equal(u.rent,900);
  assert.equal(s.money,money);
  assert.ok(s.nextOfferHour>=298);
  s.day+=10;
  offerHour(s);
  assert.ok(!s.homeOffer);
  s.day=home.nextSaleDay;
  offerHour(s);
  assert.ok(s.homeOffer);
  s.day+=2;
  assert.equal(answerOffer(s,s.homeOffer,true),false);
  offerHour(s);
  assert.ok(!s.homeOffer);
});

test("only current adult tenants in single-household homes with funds may buy",()=>{
  assert.equal(town(599).q,undefined);
  for(const change of [
    (o,u)=>{u.family[0].id++;}, (o,u)=>{u.account.cash=0;},
    (o,u)=>{u.occupied=false;}, o=>addFloor(o),
    o=>{o.investor="Firm";}, o=>{o.rentNotice={day:31,amount:100};}
  ]){
    const {s,home,u,q}=town();
    change(home,u);
    assert.equal(answerOffer(s,q,true),false);
  }
});

test("sale pays once, cancels rent, survives reload and rejects stale demolition",()=>{
  const {s,home,u,q}=town();
  const before=s.money,plan=demolitionPlan(s,home);
  assert.ok(answerOffer(s,q,true));
  assert.equal(answerOffer(s,q,true),false);
  assert.equal(s.money,before+3500);
  assert.equal(occupancy(home).income,0);
  assert.equal(setRent(u,1300),false);
  assert.equal(announceRent(s,home,200),false);
  assert.equal(addFloor(home),false);
  assert.equal(demolish(s,home,plan),false);
  assert.equal(demolishGroup(s,[{o:home,plan}]),false);
  assert.equal(home.deed.debt,2300);
  assert.equal(u.account.cash,0);
  payday(s);
  assert.ok(home.deed.debt<2300);
  assert.equal(s.money,before+3500);
  const copy=normalize(JSON.parse(JSON.stringify(s)));
  const saved=copy.objects.find(o=>o.id===home.id);
  assert.equal(saved.deed.debt,home.deed.debt);
  saved.stress=9;
  tick(copy,()=>.95);
  assert.ok(saved.units[0].occupied && !saved.abandoned);
  assert.match(demolitionPlan(copy,saved).reason,/Buy it back/);
});

test("renovation costs the household, never expands rentals and increases buyback",()=>{
  const {s,home,q,u}=town(10000);
  answerOffer(s,q,true);
  const before=s.money;
  assert.equal(home.deed.debt,0);
  assert.equal(renovate(home,s.day+6),false);
  for(const stage of [1,2,3]){
    s.day+=7;
    develop(s,addFloor);
    assert.equal(home.deed.stage,stage);
    assert.equal(home.units.length,1);
  }
  assert.ok(home.rich);
  assert.equal(u.account.cash,800);
  assert.equal(s.money,before);
  const cost=buybackCost(home);
  assert.equal(cost,11500);
  s.money=cost-1;
  assert.equal(buyBack(s,home,home.deed,cost),false);
  s.money=cost;
  assert.equal(buyBack(s,home,home.deed,7000),false);
  assert.ok(buyBack(s,home,home.deed,cost));
  assert.equal(s.money,0);
  assert.equal(u.rent,900);
  assert.ok(demolish(s,home,demolitionPlan(s,home)));
});

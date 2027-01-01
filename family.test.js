import test from "node:test";
import assert from "node:assert/strict";
import {createCity,make,normalize} from "./src/sim.js";
import {settle} from "./src/life.js";
import {payday,accounts} from "./src/banking.js";
import {familyWealth,workDay,experience} from "./src/family.js";
import {neighbourhoodDay} from "./src/utilities.js";

function family(){
  const s=createCity(),home=make("flat",0,0),unit=home.units[0];
  s.objects.push(home,make("bank",8,0));
  unit.occupied=true;
  unit.newFamilySize=2;
  settle(s);
  const [adult,child]=unit.family;
  adult.age=35;
  child.age=12;
  return {s,home,unit,adult,child};
}

test("local and regional experience carries across jobs and pauses between them",()=>{
  const {s,unit,adult,child}=family();
  adult.job="shop";
  for(s.day=2;s.day<=10;s.day++) payday(s);
  assert.equal(unit.account.income,118);
  delete adult.job;
  s.day=11;
  payday(s);
  assert.equal(adult.workDays,9);
  assert.equal(unit.account.income,76);
  adult.shiftPay=110;
  s.day++;
  payday(s);
  assert.equal(unit.account.income,122);
  workDay(adult,11);
  assert.equal(adult.workDays,10);
  assert.ok(adult.story.some(e=>e.text.includes("raise")));
  assert.equal(experience(child).days,0);
  adult.job="office";
  adult.degree=true;
  for(s.day=13;s.day<90;s.day++) payday(s);
  assert.equal(unit.account.income,213);
});

test("interest compounds on surplus savings without drawing on city funds",()=>{
  const {s,unit}=family(),a=unit.account,start=s.money;
  a.savings=10000;
  s.day=31;
  payday(s);
  assert.equal(a.interest,120);
  assert.equal(a.savings,10129);
  s.day=61;
  payday(s);
  assert.equal(a.interest,121);
  assert.equal(s.money,start);
  for(let i=0;i<13;i++){s.day+=30;payday(s);}
  assert.equal(a.history.length,12);
  const copy=normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(copy.objects.find(o=>o.units).units[0].account.history,a.history);
});

test("net worth counts renovations and deducts the outstanding loan",()=>{
  const {home,unit}=family();
  unit.account.cash=20000;
  home.deed={price:4000,stage:2,debt:1000};
  assert.deepEqual(familyWealth(home,unit),{total:25700,equity:5700,status:"Wealthy"});
  unit.account.cash=0;
  assert.equal(familyWealth(home,unit).status,"Comfortable");
});

test("surviving family retains savings and a new tenant cannot claim them",()=>{
  const {s,unit,adult,child}=family();
  s.day=31;
  adult.age=80;
  unit.account.savings=5200;
  neighbourhoodDay(s,()=>.08);
  accounts(s);
  assert.equal(unit.family.length,1);
  assert.equal(unit.account.owner,child.id);
  assert.equal(unit.account.savings,5200);
  assert.ok(child.story.some(e=>e.text.includes("Inherited")));
  unit.occupied=false;
  settle(s);
  unit.occupied=true;
  settle(s);
  assert.equal(unit.account.savings,0);
});

import test from "node:test";
import assert from "node:assert/strict";
import {createCity,make} from "./src/sim.js";
import {totals,migrate} from "./src/census.js";
import {staffing,hire} from "./src/civic.js";
import {enroll} from "./src/stories.js";
import {zoneDemand,growZones} from "./src/zone.js";
import {curbBins} from "./src/streetLife.js";
import {settle,routines,walk,resolveVisits,toss} from "./src/life.js";
import {schedule} from "./src/dispatch.js";

test("food and goods can attract the first producer even with no job seekers",()=>{
  const s=createCity(),road=make("road",0,-30,-Math.PI/2,42);
  const house=make("flat",4,-43);
  house.units[0].locals=50;
  s.peak=50;
  s.objects.push(road,house,make("water",4,-36),make("solar",-4,-36));
  settle(s);
  s.census.seeking=0;
  const demand=zoneDemand(s);
  assert.ok(demand.farm>0 && demand.factory>0);
  s.zones=["farm","factory"].map((kind,i)=>({kind,grid:true,plots:[[4,-25+i*9,0,5,5,road.id]]}));
  const farm=growZones(s,40),factory=growZones(s,40);
  assert.equal(farm.type,"farm");
  assert.equal(factory.type,"factory");
  settle(s);
  assert.ok(farm.localStaff && factory.localStaff);
});

test("untrained residents share two office entry posts and can work in production",()=>{
  const office={...make("company",0,0),cond:100}, factory={...make("factory",8,0),cond:100};
  const residents=Array.from({length:4},(_,id)=>({age:25,id,x:0,z:0}));
  const s={objects:[office]};
  for(let i=0;i<4;i++) staffing(s,residents,true);
  assert.equal(office.staff,2);
  assert.equal(hire(office,residents[2],residents),false);
  residents[2].diploma=true;
  assert.ok(hire(office,residents[2],residents));
  s.objects.push(factory);
  staffing(s,residents,true);
  assert.equal(office.staff,3);
  assert.equal(factory.staff,1);
});

test("at 600 people schooling affects growth and qualified local hires",()=>{
  const s=createCity();
  s.peak=600;
  for(let i=0;i<120;i++){
    const h=make("flat",i,2);
    h.units[0].locals=5;
    h.connected=true;
    s.objects.push(h);
  }
  const office={...make("company",0,0),connected:true,cond:100,jobs:96};
  s.objects.push(office);
  enroll(s);
  totals(s);
  assert.equal(s.schoolShort,96);
  assert.equal(office.localStaff,2);
  const before=zoneDemand(s).house;
  s.objects.push({...make("school",4,0),cond:100,level:4});
  enroll(s);
  assert.equal(s.schoolShort,0);
  assert.ok(zoneDemand(s).house>before);
  for(const day of [1,2,3,4,5,7,8,9]){
    s.day=day;
    assert.equal(office.localStaff,2);
    migrate(s,()=>1);
    totals(s);
  }
  assert.equal(office.localStaff,96);
});

test("nearby parallel streets share curb service and village sweeping clears litter",()=>{
  const s=createCity();
  s.objects.push(make("road",0,0,0,10),make("road",0,6,0,10));
  curbBins(s);
  const bins=s.objects.filter(o=>o.type==="bin");
  assert.equal(bins.length,1);
  bins[0].waste=11;
  s.clock=6;
  schedule(s);
  assert.equal(bins[0].waste,0);
  assert.equal(bins[0].collected,s.day);
});

test("a shopper walks to an automatic bin and disposes of a wrapper once",()=>{
  const s=createCity(),home=make("flat",6,5,Math.PI);
  s.objects.push(home,make("road",0,0,0,22));
  home.units[0].occupied=true;
  Object.assign(s,{day:5,weather:"Clear",clock:12});
  curbBins(s);
  settle(s);
  const p=home.units[0].family[0],bin=s.objects.find(o=>o.type==="bin");
  home.units[0].family=[p];
  Object.assign(p,{age:26,x:bin.x+3,z:bin.z,plan:"Shopping",shopped:s.day});
  routines(s);
  assert.equal(p.dest,bin.id);
  walk(p,50);
  resolveVisits(s);
  assert.ok(toss(s,p,bin,2));
  assert.equal(bin.uses,1);
  assert.ok(!toss(s,p,bin,2));
});

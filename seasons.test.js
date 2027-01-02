import test from "node:test";
import assert from "node:assert/strict";
import {calendar,announce,warning,forecast,sky} from "./src/climate.js";
import {createCity,make,normalize} from "./src/sim.js";
import {settle,people,routines,walk,resolveVisits} from "./src/life.js";
import {tradingHour} from "./src/commerce.js";
import {routeUtilities} from "./src/grid.js";
import {sewage} from "./src/sewage.js";
import {model,person,gesture} from "./src/models.js";

test("every year covers 12 months with stable season boundaries",()=>{
  const counts=new Set();
  for(let y=0;y<21;y++){
    let day=1+y*360;
    const periods=[];
    while(day<361+y*360){
      const period=calendar(day);
      assert.equal(period.start,day);
      assert.deepEqual(calendar(period.end-1),period);
      assert.ok([60,90].includes(period.days));
      periods.push(period);
      day=period.end;
    }
    assert.equal(day,361+y*360);
    assert.equal(periods.length,periods[0].count);
    assert.equal(periods.at(-1).name,"Winter");
    assert.equal(warning({day:day-1}).next.name,"Spring");
    counts.add(periods.length);
  }
  assert.deepEqual([...counts].sort(),[4,5,6]);
});
test("an announced season survives reload and brings forward real food sales",()=>{
  let s=createCity();
  s.day=293;
  assert.equal(announce(s),false);
  s.day++;
  assert.ok(announce(s));
  s=normalize(JSON.parse(JSON.stringify(s)));
  assert.ok(warning(s).announced);
  assert.equal(announce(s),false);
  const h=make("flat",0,0),store=make("store",7,0);
  h.units[0].locals=1;
  for(const o of [h,store]) Object.assign(o,{connected:true,marketId:"a",cond:100});
  s.objects.push(h,store);
  s.clock=11;
  tradingHour(s,11);
  assert.equal(h.pantryUntil,undefined);
  store.staff=1;
  tradingHour(s,11);
  assert.equal(h.pantryUntil,307);
  assert.equal(store.trade.customers,1);
  s.day=301;
  assert.equal(warning(s).announced,false);
});
test("summer cuts water, winter cuts solar output and daylight, spring restores both",()=>{
  const s=createCity(),water=make("water",0,0),solar=make("solar",10,0);
  s.objects.push(water,solar);
  settle(s);
  routeUtilities(s);
  const w=water.capacity,p=solar.capacity;
  assert.ok(w>0 && p>0);
  s.day=61;routeUtilities(s);
  assert.equal(water.capacity,w*.75);
  assert.ok(sky(61,12).temperature>30);
  s.day=301;routeUtilities(s);
  assert.equal(solar.capacity,p/2);
  assert.equal(sky(301,12).sunset-sky(301,12).sunrise,8);
  s.day=361;routeUtilities(s);
  assert.equal(water.capacity,w);
  assert.equal(solar.capacity,p);
});
test("monsoon storms fill undrained roads and pumps clear standing water",()=>{
  let rain=0;
  for(let day=121;day<=180;day++) for(let h=0;h<24;h++) rain+=forecast(day,h)==="Rain";
  assert.ok(rain>500 && rain<1200);
  const r=make("road",0,0,0,30);
  r.drainId=1;
  const s={objects:[r],day:121,weather:"Rain"};
  sewage(s,true);sewage(s,true);
  assert.ok(r.flooded);
  s.objects.push({...make("sewer",5,5),drainId:1,cond:100});
  sewage(s,true);sewage(s,true);
  assert.ok(!r.flooded);
});
test("a snowplow moves forward and clears its shift before commuter traffic",()=>{
  const g=model(make("road",0,0,0,30));
  const n=g.children.length;
  g.userData.clearSnow(4,true);
  assert.equal(g.children.length,n);
  g.userData.clearSnow(5.5,true);
  const truck=g.children.at(-1),x=truck.position.x;
  g.userData.clearSnow(6.5,true);
  assert.ok(truck.visible && truck.position.x>x);
  g.userData.clearSnow(7,true);
  assert.equal(truck.visible,false);
});
test("a child goes outside for snowballs after school and stops at dusk",()=>{
  const s=createCity(),h=make("flat",0,-30);
  s.objects.push(h,make("road",0,-25,0,24));
  Object.assign(h.units[0],{occupied:true,newFamilySize:1});
  Object.assign(s,{day:301,clock:15,weather:"Snow"});
  settle(s);
  const [p]=people(s);
  Object.assign(p,{age:10,movingIn:false,path:[],job:null});
  routines(s);walk(p,100);resolveVisits(s);
  assert.equal(p.activity,"Throwing snowballs");
  const m=person(p.id,p.age);
  gesture(m,p,null,1,false);
  assert.ok(m.userData.snowball);
  s.clock=17;routines(s);
  assert.notEqual(p.plan,"Throwing snowballs");
});

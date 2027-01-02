import test from "node:test";
import assert from "node:assert/strict";
import {Scene} from "three";
import {streetScene} from "./src/streetScene.js";
import {streetHour,streetEvent} from "./src/streetLife.js";
import {rush,activities,joinActivity} from "./src/neighborhoodEvents.js";
import {speedFactor} from "./src/streets.js";
import {createCity,make} from "./src/sim.js";
import {settle,routines,walk,resolveVisits} from "./src/life.js";

function town(clock){
  const road={...make("road",0,0,0,32),cond:100};
  return {day:8,clock,weather:"Clear",objects:[road]};
}
test("rain and heavy use slow only local traffic and an extra crew can finish early once",()=>{
  const s=town(10),r=s.objects[0];
  r.load=64;
  assert.equal(streetHour(s),undefined);
  s.weather="Rain";
  assert.match(streetHour(s),/drain/);
  const net={slowSite:streetEvent(s).road};
  assert.equal(speedFactor(net,{x:0,z:.5}),.55);
  assert.equal(speedFactor(net,{x:9,z:.5}),1);
  assert.equal(speedFactor(net,{x:0,z:.5,lift:4}),1);
  let cash=100;
  const pay=n=>{cash-=n;return true};
  assert.equal(rush(s,s.streetEvent,()=>false),false);
  assert.ok(rush(s,s.streetEvent,pay));
  assert.ok(!rush(s,s.streetEvent,pay));
  assert.equal(cash,10);
  s.clock++;
  assert.match(streetHour(s),/cleared/);
  assert.equal(s.streetHistory.length,1);
  assert.equal(streetEvent(s),undefined);
});
test("worn roads need traffic to get potholes and repair never repeats on reload",()=>{
  let s=town(7);
  Object.assign(s.objects[0],{cond:62,load:30});
  assert.equal(streetHour(s),undefined);
  s.objects[0].load=95;
  assert.match(streetHour(s),/Pothole/);
  s=JSON.parse(JSON.stringify(s));
  s.clock=11;
  streetHour(s);
  streetHour(s);
  assert.equal(s.objects[0].cond,80);
});
test("cleanup uses the correct curb, counts arrivals once and never removes more than remains",()=>{
  const s=town(9),r=s.objects[0];
  const b={...make("bin",10,-1.36),street:r.id,waste:16};
  s.objects.push(b);
  streetHour(s);
  assert.equal(streetEvent(s).road.x,10);
  assert.equal(streetEvent(s).side,-1);
  const p={plan:activities.cleanup};
  joinActivity(s,p,r);
  joinActivity(s,p,r);
  assert.equal(s.streetEvent.visitors,1);
  b.waste=3;
  s.clock=12;
  assert.match(streetHour(s),/3 kg/);
  assert.equal(b.waste,0);
});
test("a resident walks to a working farm stand and receives produce only after arrival",()=>{
  const s=createCity(),r=make("road",0,0,0,32),home=make("flat",8,5,Math.PI);
  Object.assign(s,{day:8,clock:16,weather:"Clear"});
  home.units[0].occupied=true;
  s.objects.push(home,r);
  settle(s);
  const p=home.units[0].family[0];
  home.units[0].family=[p];
  Object.assign(p,{age:32,health:100});
  const farm={...make("granary",-4,5,Math.PI),roadId:r.id,cond:100,connected:true,harvest:0,level:1};
  s.objects.push(farm);
  s.day=9;
  assert.equal(streetHour(s),undefined);
  farm.harvest=5; farm.grain=5;
  assert.match(streetHour(s),/giveaway/);
  routines(s);
  assert.equal(p.dest,r.id);
  assert.equal(s.streetEvent.visitors,0);
  walk(p,100);
  resolveVisits(s);
  assert.equal(p.snack,s.day);
  assert.equal(farm.grain,4);
  assert.equal(s.streetEvent.visitors,1);
});
test("event scenes reuse a single group and hide when the incident ends",()=>{
  const scene=new Scene(),render=streetScene(scene);
  for(const kind of ["drain","pothole","produce","cleanup"]){
    render({kind,road:town(9).objects[0]});
    render.animate(1);
    assert.equal(scene.children.length,1);
    assert.ok(scene.children[0].children.length>=2);
  }
  render();
  assert.equal(scene.children[0].visible,false);
});

test("repair crews avoid the junction and leave if their street is demolished",()=>{
  const s=town(7),r=s.objects[0];
  Object.assign(r,{cond:60,load:110});
  s.objects.push({...make("road",0,0,Math.PI/2,22),cond:100});
  streetHour(s);
  assert.ok(Math.abs(streetEvent(s).road.x)>3.6);
  s.objects.shift();
  s.clock++;
  assert.match(streetHour(s),/removed/);
  assert.equal(s.streetEvent,undefined);
});

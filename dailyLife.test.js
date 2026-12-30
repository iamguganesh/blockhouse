import test from "node:test";
import assert from "node:assert/strict";
import {fresh} from "./fixture.js";
import {make} from "./src/sim.js";
import {people,routines,resolveVisits,walk,settle} from "./src/life.js";
import {staffing} from "./src/civic.js";
import {indoorAction,entranceProgress,seeking} from "./src/dailyLife.js";
import {interiorView} from "./src/interiors.js";

test("Job searches require arrival, respect manual hiring and inform recruitment",()=>{
  const s=fresh();
  const office=make("company",12,-4);
  office.manual=true;
  s.objects.push(office);
  settle(s);
  const p=people(s)[0];
  Object.assign(p,{age:29,health:100});
  s.clock=13+p.id%2;
  s.weather="Clear";
  routines(s);
  assert.equal(p.plan,"Applying for work");
  assert.ok(!p.application && seeking(p));
  walk(p,100);
  resolveVisits(s);
  assert.equal(p.application.office,office.id);
  staffing(s,[p],true);
  assert.equal(p.job,undefined);
  office.manual=false;
  const other={...p,application:null,id:777};
  staffing(s,[other,p],true);
  assert.equal(p.job,office.id);
  assert.ok(!p.application && !seeking(p));
});

test("A resident with no nearby opening checks the job listings at home",()=>{
  const s=fresh(),p=people(s)[0];
  Object.assign(p,{age:24,health:100});
  s.clock=13+p.id%2;
  s.weather="Clear";
  routines(s);
  walk(p,100);
  resolveVisits(s);
  assert.equal(indoorAction(p,s.objects[0],s.clock),"Checking vacancies");
  assert.equal(p.searchDay,s.day);
  assert.ok(!seeking({age:17}) && !seeking({age:19,campus:1}));
});

test("A worker walks through the door only once per arrival",()=>{
  const p={id:1,job:2,dest:2,activity:"Working",start:9},office={type:"company",id:2};
  const m={};
  const work=indoorAction(p,office,9);
  assert.equal(work,"At the desk");
  assert.equal(entranceProgress(m,p,work,10),0);
  assert.equal(entranceProgress(m,p,work,10.625),.5);
  assert.equal(entranceProgress(m,p,work,12),1);
  p.path=[{x:3,z:2}];
  assert.ok(!indoorAction(p,office,10));
  assert.equal(entranceProgress(m,p,null,13),0);
  assert.equal(entranceProgress(m,p,work,14),0);
});

test("Sleep, office desks, production and a checkout use the live occupants without changing the simulation",()=>{
  const view=interiorView();
  for(const [type,activity,action] of [["flat","Home","Sleeping"],["company","Working","At the desk"],
    ["store","Shopping","Shopping"],["factory","Working","On the production line"]]){
    const b=make(type,0,0),p={id:18,name:"Dev",age:26,activity,checkout:.49,dest:b.id,job:b.id};
    const original=JSON.stringify([b,p]);
    const {scene,visible}=view.frame(b,[p],23,12,.56);
    assert.equal(visible[0].action,action);
    scene.updateMatrixWorld(true);
    scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
    if(type==="flat") assert.equal(indoorAction(p,b,9),"Relaxing");
    if(type==="store") assert.ok(scene.children.find(o=>o.userData.tools)?.userData.tools.bag.userData.card.visible);
    assert.equal(JSON.stringify([b,p]),original);
    assert.equal(view.frame(b,[],10,15,1).visible.length,0);
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import {make,fresh} from "./src/sim.js";
import {layout,stopGap,control} from "./src/junctions.js";
import {cityIssues,demandView} from "./src/reports.js";
import {sewage} from "./src/sewage.js";

test("junctions yield without signal poles until a player installs lights",()=>{
  const s=fresh(),r=make("road",0,0,0,30);
  s.objects.push(r,make("road",0,0,Math.PI/2,30));
  const n=layout(s.objects),j=n.lights[0];
  assert.equal(j.unsignalled,true);
  assert.equal(j.arms.length,4);
  control(j,[],2);
  assert.equal(stopGap(n,{x:-7,z:.5},1,0),Infinity);
  assert.equal(stopGap(n,{x:.5,z:-7},0,1),Infinity);
  r.signal=0;
  const installed=layout(s.objects);
  assert.equal(installed.lights.length,1);
  assert.equal(installed.lights[0].signalRoad,r);
  assert.equal(installed.lights[0].unsignalled,false);
  delete r.signal;
  assert.ok(layout(s.objects).lights[0].unsignalled);
});

test("demand is separate from the report directory",()=>{
  const view=demandView({house:63,store:35,company:4,farm:9,factory:2},200);
  assert.match(view,/63%/);
  assert.equal(view.match(/<article/g).length,5);
  assert.doesNotMatch(view,/Bunker|Live trips|data-guide|Reports/);
});

test("smell reports distinguish a nearby pump from unserved sewage",()=>{
  const home={units:[],population:10,marketId:1,x:0,z:0};
  const pump={type:"sewer",drainId:1,cond:100,x:4,z:0};
  const s={objects:[home,pump],day:1};
  sewage(s,true);
  const [issue]=cityIssues(s);
  assert.equal(issue.sites[0].source,pump);
  assert.match(issue.sites[0].fix,/4.0 m.*8 m/);
  pump.cond=0;
  home.backlog=900;
  sewage(s,true);
  assert.equal(cityIssues(s)[0].title,"Sewage backup");
  assert.match(cityIssues(s)[0].sites[0].fix,/working sewage pump/);
  pump.x=10;
  pump.cond=100;
  sewage(s,true);
  assert.deepEqual(cityIssues(s),[]);
});

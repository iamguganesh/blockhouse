import test from "node:test";
import assert from "node:assert/strict";
import {fresh,make,linked,normalize} from "./src/sim.js";
import {frontage} from "./src/frontage.js";
import {roadside} from "./src/streets.js";
import {elevation,serviceMap} from "./src/roads.js";
import {layout,spawn,step} from "./src/junctions.js";
import {deck,spanIssue,expressPose} from "./src/express.js";
import {streetlights} from "./src/streetlights.js";
import {roadProfiles,pavement} from "./src/roadmesh.js";
import {height} from "./src/config.js";
import {pathCrossings} from "./src/footways.js";
import {advanceErrand} from "./src/errands.js";

const span=()=>({...make("road",0,0,0,60),controlled:true,surface:"express",wide:true,cond:100});
test("an overpass joins at the ramps but never at the street or footpath below",()=>{
  const s=fresh(), h=span(), first=make("road",-30,-25,Math.PI/2,56);
  const last=make("road",30,5,Math.PI/2,20), cross=make("road",0,0,Math.PI/2,30);
  const path=make("path",7,0,Math.PI/2,12);
  s.objects.push(h,first,last,cross,path);
  assert.equal(spanIssue(h,s.objects.filter(o=>o!==h)),"");
  const live=linked(s);
  assert.ok(live.has(h) && live.has(last));
  assert.ok(!live.has(cross));
  assert.equal(pathCrossings([h,path]).length,0);
  assert.ok(layout(s.objects).lights.every(j=>Math.abs(j.x)>20));
  assert.equal(roadside([h],h),null);
  assert.equal(frontage([h],()=>true).length,0);
  assert.equal(streetlights([h]).length,0);
  assert.ok(normalize(JSON.parse(JSON.stringify(s))).objects.some(o=>o.controlled));
  const home=make("flat",-26,-9),work=make("company",34,8);
  assert.ok(serviceMap([...s.objects,home,work])(home,work)?.length);
  const unserved=make("company",0,-4);
  assert.equal(serviceMap([h,first,home,unserved])(home,unserved),null);
});
test("ramps have clearance checks and rendered elevations agree with both traffic levels",()=>{
  const h=span(), cross=make("road",19,0,Math.PI/2,30);
  assert.ok(spanIssue(h,[cross]));
  assert.ok(spanIssue(cross,[h]));
  assert.ok(spanIssue({...h,len:31},[]));
  assert.equal(deck(h,30),0);
  assert.equal(deck(h,0),3.2);
  assert.equal(elevation([h],h,0),0);
  assert.equal(elevation([h],h,Math.PI/2),3.2);
  const profiles=roadProfiles([h]);
  const a=pavement(h,profiles.get(h)).geometry.attributes.position;
  assert.ok(Array.from({length:a.count},(_,i)=>i).some(i=>Math.abs(a.getX(i))<.01 &&
    Math.abs(a.getY(i)-height(a.getX(i),a.getZ(i))-3.32)<.001));
});
test("a car passes a slower driver, checks its blind spot and returns to its lane",()=>{
  const h=span(), net={express:[h],lights:[],busy:[]};
  const slow={x:-2,z:1.61,angle:Math.PI/2,v:1,lift:3.2};
  const c={x:-10,z:1.61,angle:Math.PI/2,v:6,lift:3.2,s:0,route:{len:40,
    points:[{x:-10,z:1.61},{x:30,z:1.61}]}};
  const blocked={...c};
  expressPose(net,c,blocked,[slow,{...slow,x:-11,z:.55}],.1);
  assert.equal(blocked.z,1.61);
  const p={shopCar:c,path:[]};
  let passed=false;
  for(let i=0;i<120 && !c.done;i++){
    advanceErrand(p,.05,net,[c,slow],[h]);
    if(Math.abs(c.x-slow.x)<1 && c.z<.75) passed=true;
  }
  assert.ok(passed);
  assert.ok(c.done);
  assert.equal(c.lift,0);
});
test("regional cars climb a connected span and return safely",()=>{
  const s=fresh(), h={...span(),x:8,z:-21,a:Math.PI/2};
  s.objects.push(h);
  const net=layout(s.objects),cars=spawn(net.h);
  net.express=[h];
  const up=new Set(),back=new Set();
  for(let i=0;i<1500;i++){
    step(net,cars,.05);
    for(const c of cars){
      if(c.route && Math.abs(c.z+21)<4 && c.lift>3) up.add(c);
      if(!c.route && up.has(c)) back.add(c);
    }
  }
  assert.ok(back.size>0);
});

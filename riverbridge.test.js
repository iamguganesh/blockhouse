import {test} from "node:test";
import assert from "node:assert/strict";
import {crossingPoints,riverZ,bankDistance} from "./src/river.js";
import {planStreets,serviceMap} from "./src/roads.js";
import {fresh,make,normalize} from "./src/sim.js";
import {settle} from "./src/life.js";
import {startIncident} from "./src/civic.js";
import {dispatch,assigned,serviceStep} from "./src/dispatch.js";

test("crossing spans the channel and lands on dry ground across the map",()=>{
  for(let x=-195;x<196;x++){
    const [a,b]=crossingPoints([],x);
    assert.equal(b.z-a.z,18);
    assert.ok(bankDistance(a.x,a.z)>2.9 && bankDistance(b.x,b.z)>2.9);
    assert.ok(a.z<riverZ(x) && b.z>riverZ(x));
  }
});

test("an ambulance crosses the saved river road and returns in the opposite lane",()=>{
  const s=fresh(), x=-25, z=riverZ(x);
  const roads=[-1,1].map(side=>make("road",x,z+side*16,Math.PI/2,12));
  const clinic=make("clinic",x-4,z-16,Math.PI/2);
  const home=make("flat",x-4,z+16,Math.PI/2);
  home.units[0].occupied=true;
  s.objects.push(...roads,clinic,home);
  settle(s);
  assert.equal(serviceMap(s.objects)(clinic,home),null);
  const points=crossingPoints(s.objects,x+0.9);
  assert.deepEqual(points.map(p=>p.x),[x,x]);
  const [r]=planStreets(points,"Straight");
  s.objects.push(make("road",r.x,r.z,r.a,r.len));
  const copy=normalize(JSON.parse(JSON.stringify(s)));
  const e=startIncident(copy,{type:"clinic",risk:"Medical emergency",loss:900,damage:0},copy.objects.find(o=>o.id===home.id));
  assert.ok(dispatch(copy));
  const van=assigned(copy);
  let out,back;
  for(let i=0;i<800 && copy.trips.length;i++){
    serviceStep(copy,0.05);
    if(Math.abs(van.z-z)<0.5) {
      if(van.returning) back=van.x-x;
      else out=van.x-x;
    }
  }
  assert.ok(e.safe);
  assert.ok(out*back<0);
  assert.equal(copy.trips.length,0);
});

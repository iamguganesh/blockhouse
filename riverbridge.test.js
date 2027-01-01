import {test} from "node:test";
import assert from "node:assert/strict";
import {riverZ} from "./src/river.js";
import {serviceMap} from "./src/roads.js";
import {fresh,make,normalize} from "./src/sim.js";
import {settle} from "./src/life.js";
import {startIncident} from "./src/civic.js";
import {dispatch,assigned,serviceStep} from "./src/dispatch.js";

test("an ambulance crosses the saved river road and returns in the opposite lane",()=>{
  const s=fresh(), x=-25, z=riverZ(x);
  const roads=[-1,1].map(side=>make("road",x,z+side*16,Math.PI/2,12));
  const clinic=make("clinic",x-4,z-16,Math.PI/2);
  const home=make("flat",x-4,z+16,Math.PI/2);
  home.units[0].occupied=true;
  s.objects.push(...roads,clinic,home);
  settle(s);
  assert.equal(serviceMap(s.objects)(clinic,home),null);
  // Dedicated crossings were saved as ordinary road segments.
  s.objects.push(make("road",x,z,Math.PI/2,20));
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

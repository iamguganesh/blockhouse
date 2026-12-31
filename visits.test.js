import test from "node:test";
import assert from "node:assert/strict";
import {make,createCity,apartments,save} from "./src/sim.js";
import {postcard,visitCity,encodeVisit,decodeVisit} from "./src/visits.js";

test("visit preserves architecture and aggregate households without sharing private saves",async()=>{
  const city=createCity();
  const home=apartments(make("flat",2,-15));
  home.architecture="Pool terraces";
  home.units[0].occupied=true;
  home.units[0].family=[{name:"Private"}];
  home.units[1].locals=4;
  city.objects.push(home,{...make("road",0,-20,0,22),surface:"stone"});
  city.pavers=[{x:1,z:-11,a:0,finish:"Stone"}];
  city.neighbour={name:"Private"};
  city.money=9876543;
  const raw=JSON.stringify(postcard(city));
  assert.doesNotMatch(raw,/Private|9876543|family|account|money/);
  const copy=await decodeVisit(await encodeVisit(city));
  assert.equal(copy.objects[1].architecture,home.architecture);
  assert.equal(copy.objects[1].units.reduce((n,u)=>n+u.locals,0),5);
  assert.equal(copy.objects[2].surface,"stone");
  assert.deepEqual(copy.pavers,city.pavers);
  assert.equal(copy.objects.filter(o=>o.highway).length,1);
});
test("reject unknown objects, invalid coordinates and broken invitations",async()=>{
  const city=createCity();
  for(const row of [{type:"constructor",x:0,z:0},{type:"flat",floors:1e8,x:0,z:0},{type:"flat",x:NaN,z:0}]){
    assert.throws(()=>visitCity({...postcard(city),sites:[row]}));
  }
  await assert.rejects(decodeVisit("bad!"));
});
test("visitor auto-save cannot overwrite local city",()=>{
  let writes=0;
  const storage=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  Object.defineProperty(globalThis,"localStorage",{value:{setItem(){writes++;}},configurable:true});
  try{
    globalThis.blockhouseVisit=createCity();
    assert.equal(save(globalThis.blockhouseVisit),false);
    assert.equal(writes,0);
    assert.ok(save(createCity()));
  } finally {
    delete globalThis.blockhouseVisit;
    if(storage) Object.defineProperty(globalThis,"localStorage",storage);
    else delete globalThis.localStorage;
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import {accountSlot,reconcile,upload,storeCity,useSlot} from "./src/accountSave.js";

const city=day=>({day,money:500,objects:[],neighbour:{day}});
function storage(){
  const values=new Map();
  return {getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
}
test("only the first account imports an offline town, including the second district",async()=>{
  const db=storage();
  const a=accountSlot(db,"a",()=>city(6));
  assert.equal(a.dirty,true);
  assert.equal(accountSlot(db,"b",()=>city(6)).city,null);
  await upload(a,async request=>{
    assert.equal(request.player,"a");
    assert.deepEqual(request.city,city(6));
    return {revision:request.revision};
  });
  assert.deepEqual(accountSlot(db,"a",()=>null).city,city(6));
});
test("a fresh device opens the account city and a stale account update cannot replace local edits",()=>{
  const slot=accountSlot(storage(),"a",()=>null);
  assert.equal(reconcile(slot,{revision:"v1",city:city(6)}),"downloaded");
  assert.equal(reconcile(slot,{revision:"v1"}),"same");
  slot.write({dirty:true,raw:JSON.stringify(city(8))});
  assert.equal(reconcile(slot,{revision:"v2",city:city(12)}),"conflict");
  assert.equal(slot.city.day,8);
  assert.equal(slot.base,"v1");
});
test("an edit during a slow upload remains pending after reload",async()=>{
  const db=storage();
  const slot=accountSlot(db,"a",()=>city(3));
  useSlot(slot,()=>{});
  try{
    await upload(slot,async request=>{
      storeCity(city(4));
      return {revision:request.revision};
    });
    const persisted=accountSlot(db,"a",()=>null);
    assert.equal(persisted.city.day,4);
    assert.equal(persisted.dirty,true);
    assert.ok(persisted.base);
  }finally{useSlot(null);}
});
test("lost responses and offline retries retain the local city",async()=>{
  const db=storage(),slot=accountSlot(db,"a",()=>city(4));
  await assert.rejects(upload(slot,async()=>{throw Error("offline");}));
  const retry=accountSlot(db,"a",()=>null);
  assert.equal(retry.dirty,true);
  assert.equal(reconcile(retry,{revision:slot.pending,city:city(4)}),"same");
  assert.equal(retry.base,slot.pending);
  assert.deepEqual(retry.city,city(4));
});

import {test} from "node:test";
import assert from "node:assert/strict";
import {savedFriends,remember,forget,statusFor} from "./src/roster.js";

test("friend status separates service failure, hidden activity and expired invitations",()=>{
  const id="BH-0123456789ABCDEF";
  assert.equal(statusFor(id,undefined),"Unknown");
  assert.equal(statusFor(id,[]),"Unavailable");
  assert.equal(statusFor(id,[{friend_code:id,online:false}]),"Offline");
  assert.equal(statusFor(id,[{friend_code:id,online:true}]),"Online");
});
test("friend list uses its own storage and updates repeated IDs",()=>{
  const storage=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  const data=new Map([["blockhouse-v4","home"]]);
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
    setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)
  }});
  try{
    const code="BH-0123456789ABCDEF";
    assert.throws(()=>remember("invalid","Alex"));
    remember(code,"City");
    remember(code,"Arun");
    assert.deepEqual(savedFriends(),[{code,name:"Arun"}]);
    forget(code);
    assert.deepEqual(savedFriends(),[]);
    assert.equal(data.get("blockhouse-v4"),"home");
  } finally {
    if(storage) Object.defineProperty(globalThis,"localStorage",storage);
    else delete globalThis.localStorage;
  }
});

import {friendCode,groupRequests} from "./src/roster.js";
test("requests need a permanent ID and snapshots cannot identify an account",()=>{
  const id="BH-0123456789ABCDEF";
  assert.equal(friendCode("https://iamguganesh.github.io/blockhouse/#friend="+id),id);
  assert.equal(friendCode(" "+id.toLowerCase()),id);
  assert.equal(friendCode("https://iamguganesh.github.io/blockhouse/#visit=abcdef"),null);
});
test("incoming and outgoing requests are never counted as accepted friends",()=>{
  const rows=["sent","friend","incoming"].map(state=>({state}));
  assert.deepEqual(groupRequests(rows),[[rows[2]],[rows[0]],[rows[1]]]);
});

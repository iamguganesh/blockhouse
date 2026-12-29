import test from "node:test";
import assert from "node:assert/strict";
import { yardFence } from "./src/fences.js";
import { estatePlan } from "./src/estates.js";

test("road-facing fences leave the entrance and driveway open at every house size", () => {
  for (const w of [3,5,7]) for (const d of [3,5,7]) {
    const {path,drive} = d===3 ? {path:-0.16*w} :
      estatePlan({type:"flat",lotW:w,lotD:d,x:0,z:0});
    for (let style=0;style<4;style++) {
      let front=0, rear=0;
      yardFence((color,x,y,z,width,h,depth)=>{
        assert.ok(Math.abs(x)+width/2<=w/2 && Math.abs(z)+depth/2<=d/2);
        if(z>d/2-.15) {
          front++;
          assert.ok(Math.abs(x-path)-width/2>=.24);
          if(drive!=null) assert.ok(Math.abs(x-drive)-width/2>=.55);
        }
        if(z<-d/2+.15) rear++;
      },w,d,path,drive,style);
      assert.ok(front && rear);
    }
  }
});

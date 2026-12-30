import test from "node:test";
import assert from "node:assert/strict";
import { step } from "./src/junctions.js";

test("drivers wait for a gap, pass and return on both carriageways", () => {
  for (const side of [-1, 1]) {
    const lane = side === 1 ? 3 : 2;
    const net = { time: 0, lights: [], h: { x: 0, z: 0, len: 400 }, entries: [] };
    const car = { side, lane, outer: true, x: 0, z: side * 1.94, v: 7 };
    const truck = { ...car, truck: true, x: 8 * side };
    const blocker = { ...car, lane: lane - 2, outer: false, z: side * 0.73 };
    step(net, [car, truck, blocker], 0.05);
    assert.ok(!car.shift);
    let passed = false;
    for (let i = 0; i < 200; i++) {
      step(net, [car, truck], 0.05);
      if (!car.outer) passed = true;
      assert.ok(Math.abs(car.x - truck.x) > 2.9 || Math.abs(car.z - truck.z) > 1);
    }
    assert.ok(passed && car.outer && !car.shift && (car.x - truck.x) * side > 5);
  }
});

test("a stopped freight truck under the flyover can be passed without forcing a fast rear driver to brake",()=>{
  const net={time:0,lights:[],h:{x:0,z:0,len:432},entries:[{x:0,next:100}]};
  const truck={kind:"freight",x:0,z:1.94,velocity:0};
  const car={lane:3,side:1,outer:true,x:-7,z:1.94,v:2};
  const rear={lane:1,side:1,outer:false,x:-17,z:0.73,v:10};
  const cars=[car,rear];
  step(net,cars,0.1,[truck]);
  assert.ok(!car.shift);
  let passed=false;
  for(let i=0;i<120;i++){
    step(net,cars,0.05,[truck]);
    assert.ok(rear.v>9);
    if(Math.abs(car.x)<2.9){
      assert.ok(Math.abs(car.z-truck.z)>1);
      passed=true;
    }
  }
  assert.ok(passed && car.x>10);
});

test("a seven-vehicle queue behind a disabled load drains under the flyover",()=>{
  const net={time:0,lights:[],h:{x:0,z:0,len:432},entries:[{x:0,next:100}]};
  const load={kind:"freight",x:0,z:1.94,velocity:0};
  const cars=Array.from({length:7},(_,i)=>({
    lane:3,side:1,outer:true,x:-4-3*i,z:1.94,v:0,truck:i===0,
  }));
  for(let i=0;i<600;i++){
    step(net,cars,0.05,[load]);
    for(const car of cars){
      if(Math.abs(car.x)<2.9) assert.ok(Math.abs(car.z-load.z)>1);
      for(const other of cars) if(car!==other)
        assert.ok(Math.abs(car.x-other.x)>2 || Math.abs(car.z-other.z)>0.95);
    }
  }
  assert.ok(cars.every(c=>c.x>15 && c.v>4));
});

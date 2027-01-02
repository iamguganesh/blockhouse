import test from "node:test";
import assert from "node:assert/strict";
import { make, fresh } from "./src/sim.js";
import {
  layout,
  spawn,
  step,
  phase,
  stopGap,
  control,
} from "./src/junctions.js";
import { dist, street } from "./src/roads.js";
function town() {
  const s = fresh();
  s.objects.push(make("road", 10, -42, Math.PI / 2, 18));
  return s;
}
test("both carriageways send cars to the street and accept them back without stopping through lanes", () => {
  const n = layout(town().objects),
    cars = spawn(n.h),
    returned = new Set(),
    deep = new Set();
  assert.equal(n.ramps.length, 4);
  for (let i = 0; i < 2400; i++) {
    const previous = cars.map((c) => ({ ...c }));
    step(n, cars, 0.04);
    for (const c of cars) {
      const before = previous[c.id];
      if (!c.route) assert.ok(c.v > 4, "through traffic stalled");
      if (c.route || before.route) assert.ok(dist(c, before) < 0.55);
      if (c.z > -35) deep.add(c.id);
      if (before.route && !c.route) {
        assert.equal(c.z, n.h.z + c.side * 1.94);
        assert.ok(deep.has(c.id));
        returned.add(c.side);
      }
    }
  }
  assert.equal(returned.size, 2);
});
test("waiting queues shorten green, amber and all-red protect the handover", () => {
  const j = {
    x: 0,
    z: 0,
    arms: [
      { a: 0, main: true },
      { a: Math.PI / 2, main: false },
    ],
  };
  const queue = [4, 7, 10].map((z) => ({ x: 0, z, v: 0, angle: Math.PI }));
  const active = [{ x: 5, z: 0, v: 0, angle: -Math.PI / 2 }];
  const quiet = { ...j };
  control(j, [...active, ...queue], 3);
  control(quiet, [...active, queue[0]], 3);
  assert.equal(phase(quiet, true), "green");
  assert.equal(phase(j, true), "amber");
  control(j, queue, 1);
  assert.equal(phase(j, true), "red");
  assert.equal(phase(j, false), "red");
  control(j, queue, 1);
  assert.equal(phase(j, false), "green");
});
test("a second highway link provides a through route and installed junction signals get separate phases", () => {
  const s = town();
  s.objects.push(
    Object.assign(make("road", 18, -40, 0, 16),{signal:-8}),
    make("road", 26, -45.5, Math.PI / 2, 11),
  );
  const n = layout(s.objects),
    cars = spawn(n.h);
  assert.equal(n.lights.length, 1);
  const p = { x: 10, z: -35 };
  assert.equal(stopGap(n, p, 0, -1), Infinity);
  n.lights[0].main = false;
  assert.ok(Number.isFinite(stopGap(n, p, 0, -1)));
  let completed = 0;
  for (let i = 0; i < 3600; i++) {
    const through = cars.filter((c) => c.route && c.route.turn == null);
    step(n, cars, 0.04);
    completed += through.filter((c) => !c.route).length;
    assert.ok(
      !(
        phase(n.lights[0], true) === "green" &&
        phase(n.lights[0], false) === "green"
      ),
    );
  }
  assert.ok(completed >= 3);
});
test("an isolated street, broken link and a flyover crossing cannot create false entrances", () => {
  const s = town();
  s.objects[1].cond = 0;
  s.objects.push(
    make("road", 12, -18, 0, 9),
    make("bridge", 0, -51, Math.PI / 2),
  );
  assert.equal(layout(s.objects).entries.length, 0);
  assert.equal(layout(s.objects).lights.length, 0);
});
test("a curved road is one trip with no signals on its bends", () => {
  const s = fresh();
  s.objects.push(
    ...street([
      { x: 10, z: -51 },
      { x: 10, z: -40 },
      { x: 17, z: -31 },
    ]),
  );
  const n = layout(s.objects);
  assert.equal(n.lights.length, 0);
  assert.equal(n.entries.length, 1);
  assert.ok(n.entries[0].routes[0].points.some((p) => p.x > 16));
});

test("short and diagonal highway connections keep clearing under peak visitor demand", () => {
  for (const [length, angle] of [
    [16, 0],
    [22, 0.35],
    [40, -0.6],
    [70, -0.15],
  ]) {
    const s = fresh(),
      net = layout(s.objects),
      cars = spawn(net.h);
    step(net, cars, 1);
    s.objects.push(
      make(
        "road",
        (Math.sin(angle) * length) / 2,
        net.h.z + (Math.cos(angle) * length) / 2,
        Math.PI / 2 + angle,
        length,
      ),
    );
    const joined = layout(s.objects);
    joined.interval = 1.6;
    const returned = new Set(),
      waits = new Map();
    for (let i = 0; i < 2600; i++) {
      const local = cars.filter((c) => c.route);
      step(joined, cars, 0.05);
      for (const c of local) {
        if (!c.route) returned.add(c.side);
        const prior = waits.get(c);
        const stopped = c.route && prior?.s === c.s ? prior.stopped + 1 : 0;
        assert.ok(stopped < 240, "stalled at " + length + " m, angle " + angle);
        waits.set(c, { s: c.s, stopped });
      }
    }
    assert.equal(returned.size, 2);
  }
});

import { driveway, accessRoute, network, rampPose } from "./src/roads.js";
test("interchange decks leave both outer truck lanes clear and split at grade", () => {
  for (const skew of [-0.6, 0, 0.35]) {
    const s = fresh();
    s.objects.push(
      make(
        "road",
        Math.sin(skew) * 12,
        -51 + Math.cos(skew) * 12,
        Math.PI / 2 + skew,
        24,
      ),
    );
    const net = layout(s.objects);
    assert.equal(net.ramps.length, 4);
    for (const path of net.ramps) {
      const overpass = path.some((p) => p.lift > 2);
      for (const p of path) {
        const z = p.z - net.h.z;
        // A truck reaches 1.7 above terrain. Include space for the deck edges.
        if (overpass && Math.abs(z) < 3.08)
          assert.ok(
            p.lift >= 1.93 || (z < -1.9 && p.lift === 0),
            JSON.stringify(p),
          );
        if (Math.abs(z) < 3.08 && p.lift < 1.93) assert.equal(p.lift, 0);
      }
    }
  }
});
test("parking and moving vans follow the signed slip lanes in both directions", () => {
  const s = fresh(),
    lot = make("parking", 5, -30, Math.PI / 2);
  s.objects.push(make("road", 0, -36, Math.PI / 2, 30), lot);
  const net = layout(s.objects),
    route = driveway(s.objects, lot, 0);
  for (const outbound of [false, true]) {
    const ramp = net.ramps[outbound ? 1 : 0];
    for (const routePath of [
      outbound ? route.departure : route.arrival,
      accessRoute(network(s.objects), lot, outbound),
    ]) {
      const link = routePath.filter((p) => p.lift != null);
      assert.equal(link.length, ramp.length);
      for (let i = 1; i < link.length; i++) {
        const a = link[i - 1],
          b = link[i],
          mid = {};
        assert.ok(dist(b, ramp[i]) < 0.001);
        rampPose(mid, a, b, dist(a, b) / 2, []);
        assert.ok(Math.abs(mid.lift - (a.lift + b.lift) / 2) < 0.0001);
      }
    }
  }
});

test("peak visitors clear paired highway entrances and a six-junction grid", () => {
  for (const complex of [false,true]) {
    const s = fresh();
    const feeder = x => make("road",x,-31,Math.PI/2,40);
    s.objects.push(feeder(0), make("road",0,-30,0,42));
    if (complex) s.objects.push(make("road",0,-17,0,42),feeder(16),feeder(-16));
    else s.objects.push(feeder(18));
    const n=layout(s.objects), cars=spawn(n.h);
    n.interval=2;
    for(let i=0;i<160;i++) step(n,cars,1);
    const local=cars.filter(c=>c.route).map(c=>[c,c.route,c.s]);
    assert.ok(local.length>0);
    for(let i=0;i<60;i++) step(n,cars,1);
    for(const [car,route,s] of local)
      assert.ok(car.route!==route || car.s!==s, "immobile driver "+car.id);
  }
});

test("opposing slip lanes keep clearing after a short turn or straight feeder",()=>{
  for (const [length,bend] of [[7,true],[9,true],[11,false],[32,false]]) {
    const roads=[make("road",0,-51+length/2,Math.PI/2,length)];
    if (bend) roads.push(make("road",10,-51+length,0,20));
    const net=layout([...fresh().objects,...roads]), cars=spawn(net.h);
    let last=0;
    for(let i=0;i<110;i++) {
      const visiting=cars.filter(c=>c.route);
      step(net,cars,1);
      if (visiting.some(c=>!c.route)) last=i;
    }
    assert.ok(last>85,"stalled on "+length+" m feeder");
  }
});

test("two level slip roads serve the near outer lane under the flyover", () => {
  const n = layout(town().objects);
  const lower = n.ramps.filter(path => path.every(p => p.lift === 0));
  assert.equal(lower.length, 2);
  assert.equal(lower[0][0].z, n.h.z + 1.94);
  assert.equal(lower[1].at(-1).z, n.h.z + 1.94);
  assert.ok(lower[0][0].x < lower[1].at(-1).x);
});

import { atDistance } from "./src/roads.js";
test("an uninterrupted outer lane opens a gap for a waiting driver", () => {
  const n = layout(town().objects);
  const cars = spawn(n.h).filter(c => c.lane === 3);
  cars.forEach((c,i) => Object.assign(c, {x: -90 + i*5, v:7, truck:false}));
  const entry = n.entries[0];
  entry.next = 100;
  const route = entry.routes.find(r => r.side === 1);
  const s = route.len - 7.2;
  const visitor = {...cars[0], id:151, route, s, entry, onRamp:true,
    ...atDistance(route.points,s)};
  cars.push(visitor);
  for (let i = 0; i < 240 && visitor.route; i++) step(n,cars,0.05);
  assert.ok(!visitor.route);
  assert.ok(cars.every(c => c.v > 0));
});

test("an outer lane held at a red light registers on the detector", () => {
  const j = {x:0, z:0, highway:true, arms:[{a:0,main:false}]};
  const car = {x:5,z:1.94,angle:-Math.PI/2,v:0};
  assert.equal(stopGap({lights:[j]},car,-1,0),0);
  control(j,[car],5);
  assert.equal(j.stage,"amber");
});

test("each ramp has a distinct street endpoint and a distinct motorway endpoint",()=>{
  const n=layout(town().objects);
  const street=[], highway=[];
  for (const path of n.ramps) {
    const ends=[path[0],path.at(-1)].sort((a,b)=>a.z-b.z);
    highway.push(ends[0]);
    street.push(ends[1]);
  }
  for (const ends of [street,highway])
    for (const [i,p] of ends.entries())
      for(const q of ends.slice(i+1)) assert.ok(dist(p,q)>1);
  assert.ok(street[0].z-street[2].z>2.5);
});

test("coincident through drivers separate after a road rebuild",()=>{
  const n=layout(town().objects);
  const cars=spawn(n.h).filter(c=>c.lane===3).slice(0,2);
  for(const c of cars) Object.assign(c,{x:5,v:0});
  step(n,cars,4);
  assert.ok(cars.every(c=>c.v>0));
  assert.ok(dist(...cars)>2.3);
});

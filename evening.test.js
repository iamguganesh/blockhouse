import test from "node:test";
import assert from "node:assert/strict";
import { createCity, make, normalize } from "./src/sim.js";
import { people, settle, routines, walk, resolveVisits } from "./src/life.js";
import { schedule, serviceStep, invalidateRoutes } from "./src/dispatch.js";
import { trafficMix } from "./src/audio.js";
import { patrolPass } from "./src/evening.js";
function block() {
  const s = createCity();
  Object.assign(s, { clock: 19, day: 1, weather: "Clear", meetingDay: 1 });
  for (const x of [0, 6]) {
    const h = make("flat", x, -29.7);
    Object.assign(h.units[0], { occupied: true, newFamilySize: 1 });
    s.objects.push(h);
  }
  s.objects.push(
    make("road", 0, -25, 0, 36),
    make("store", -8, -29.6),
    make("security", 12, -29.4),
  );
  settle(s);
  for (const p of people(s)) p.age = 24;
  return s;
}
function run(s, n) {
  for (let i = 0; i < n; i++) serviceStep(s, 0.1);
}
test("ice cream service is seasonal, ends at closing and needs a clear curb", () => {
  for (const [day, clock, weather] of [
    [301, 19, "Clear"],
    [119, 21, "Snow"],
    [31, 19, "Rain"],
    [40, 14, "Clear"],
    [40, 22, "Clear"],
  ]) {
    const s = Object.assign(block(), { day, clock, weather });
    schedule(s);
    routines(s);
    assert.ok(!s.cart && !s.trips?.some((t) => t.kind === "icecream"));
  }
  const s = block();
  schedule(s);
  assert.ok(s.cart);
  s.clock = 22;
  schedule(s);
  run(s, 1);
  assert.ok(!s.cart && !s.trips.some((t) => t.kind === "icecream"));
});
test("a couple walks to separate spots, shares a moment only once, then returns home", () => {
  const s = block(),
    [a, b] = people(s);
  a.spouse = b.id;
  b.spouse = a.id;
  routines(s);
  assert.equal(a.plan, "Ice cream date");
  walk(a, 100);
  resolveVisits(s);
  assert.equal(a.activity, "Waiting for a date");
  walk(b, 100);
  resolveVisits(s);
  assert.equal(a.activity, "Eating ice cream");
  assert.notEqual(a.x, b.x);
  assert.equal(a.partner, b.id);
  assert.ok(s.chat.date);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  routines(copy);
  resolveVisits(copy);
  const [p] = people(copy);
  assert.equal(p.relations[b.id], 4);
  assert.equal(p.story.length, 1);
  copy.clock = 22;
  routines(copy);
  for (const member of people(copy)) {
    assert.equal(member.plan, "Home");
    walk(member, 100);
  }
  resolveVisits(copy);
  assert.ok(people(copy).every((p) => p.activity === "Home"));
});
test("children and family members are excluded from dating", () => {
  for (const change of [
    (a) => (a.age = 17),
    (a, b) => (a.parents = [b.id]),
    (a, b) => (a.parents = b.parents = [43]),
  ]) {
    const s = block();
    change(...people(s));
    routines(s);
    assert.ok(!s.cart.pair);
  }
});
test("ice cream vans follow roads, stop to serve, return, and respect road edits", () => {
  const s = block();
  schedule(s);
  schedule(s);
  assert.equal(s.trips.length, 1);
  const t = s.trips[0];
  assert.equal(t.kind, "icecream");
  run(s, 32);
  assert.ok(t.wait > 0);
  assert.ok(Math.abs(t.z + 25) < 1);
  run(s, 46);
  assert.ok(t.returning);
  run(s, 40);
  schedule(s);
  assert.equal(s.trips.length, 0);
  const changed = block();
  schedule(changed);
  changed.objects = changed.objects.filter((o) => o.type !== "road");
  invalidateRoutes(changed);
  schedule(changed);
  assert.ok(!changed.cart);
  assert.equal(changed.trips.length, 0);
});
test("quiet police rounds send nearby walkers home, leave distant residents alone and stop a nearby theft", () => {
  const s = block(),
    [a, b] = people(s);
  routines(s);
  walk(a, 100);
  walk(b, 100);
  resolveVisits(s);
  s.clock = 21;
  schedule(s);
  routines(s);
  const t = s.trips.find((t) => t.kind === "patrol");
  assert.ok(t);
  run(s, 36);
  assert.equal(a.plan,"Ice cream date");
  assert.ok(!t.message);
  Object.assign(a,{plan:"Night stroll",activity:"Walking",partner:null});
  patrolPass(s,t,[a]);
  assert.ok(t.message);
  assert.equal(a.plan, "Home");
  assert.ok(a.path.length);
  assert.equal(trafficMix([[t]], t, 1, 0).siren, 0);
  b.x = 90;
  b.plan = "Jogging";
  delete b.warnedNight;
  s.incident = { service: "security", target: a.home };
  patrolPass(s, t, [b]);
  assert.equal(b.plan, "Jogging");
  assert.ok(s.incident.safe);
  run(s, 100);
  assert.ok(t.done);
  const quiet = block();
  quiet.day = 2;
  quiet.clock = 21;
  schedule(quiet);
  assert.ok(quiet.trips?.some((v) => v.kind === "patrol"));
});

test("Night beats rotate, guard conversations persist and a worker finishes a repair",()=>{
  const s=block();
  s.clock=22;
  const h=make("flat",-14,-29.7);
  Object.assign(h.units[0],{occupied:true,newFamilySize:3});
  s.objects.push(h);
  settle(s);
  for(const p of people(s)) p.age=28;
  const road=s.objects.find(b=>b.type==="road"&&!b.highway);
  road.cond=90;
  schedule(s);
  routines(s);
  const staff=people(s).find(p=>p.plan==="Street maintenance");
  const walker=people(s).find(p=>p.plan==="Night stroll");
  assert.ok(staff && walker);
  const t=s.trips.find(t=>t.kind==="patrol");
  t.queued=false;
  for(const p of [staff,walker]){
    walk(p,100);
    Object.assign(t,{x:p.x,z:p.z});
    patrolPass(s,t,[p]);
  }
  assert.equal(walker.plan,"Home");
  assert.equal(staff.plan,"Street maintenance");
  resolveVisits(s);
  resolveVisits(s);
  assert.equal(road.cond,92);
  assert.ok(s.patrolChat.question && s.patrolChat.reply);
  const copy=normalize(JSON.parse(JSON.stringify(s)));
  copy.clock=23;
  const p=people(copy).find(q=>q.id===staff.id);
  Object.assign(p,{plan:"Night stroll",activity:"Walking"});
  patrolPass(copy,{shift:copy.day,x:p.x,z:p.z,base:t.base},[p]);
  assert.equal(copy.patrolLog.length,2);
  assert.notEqual(copy.patrolChat.question,s.patrolChat.question);
  assert.notEqual(copy.patrolChat.reply,s.patrolChat.reply);
  copy.day++;copy.clock=0;
  routines(copy);
  assert.ok(people(copy).every(p=>!["Night stroll","Street maintenance"].includes(p.plan)));
});

test("late patrons can reach a performance, buy tea and go home at midnight",async()=>{
  const {curtains}=await import("./src/shows.js");
  for(const [type,hour] of [["theatre",22],["teahouse",23]]){
    const s=block();
    const venue=make(type,0,-20.5,Math.PI);
    s.objects.push(venue);
    for(const x of [-16,-10,-4,2,8,14]){
      const h=make("flat",x,-14);
      Object.assign(h.units[0],{occupied:true,newFamilySize:4});
      s.objects.push(h);
    }
    settle(s);
    for(const p of people(s)) p.age=25;
    s.clock=hour;
    curtains(s);
    routines(s);
    const fans=people(s).filter(p=>p.dest===venue.id);
    assert.ok(fans.length>0);
    for(const p of fans){
      patrolPass(s,{shift:s.day,x:p.x,z:p.z},[p]);
      assert.equal(p.dest,venue.id);
      walk(p,100);
    }
    resolveVisits(s);
    assert.ok(venue.show.audience.length);
    s.day++;s.clock=0;
    routines(s);
    assert.ok(fans.every(p=>p.dest===p.home));
  }
});

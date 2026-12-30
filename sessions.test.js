import test from "node:test";
import assert from "node:assert/strict";
import {fresh} from "./fixture.js";
import {make} from "./src/sim.js";
import {people,routines,resolveVisits,walk,settle} from "./src/life.js";
import {sessionCandidates,scheduleSession,sessionState,completeSession} from "./src/sessions.js";
import {interiorView} from "./src/interiors.js";
import {attend} from "./src/stories.js";

function town(type){
  const s=fresh(), b=make(type,12,-4);
  s.objects.push(b);
  const [p,other]=people(s);
  p.age=type==="university"?23:12;
  other.age=50;
  s.clock=10;s.weather="Clear";
  settle(s);
  return {s,b,p};
}
for (const type of ["school","university"]) test(type+" tutoring gives a second credit only after arrival",()=>{
  const {s,b,p}=town(type);
  const key=type==="school"?"classes":"lectures";
  p[key]=type==="school"?6:10;
  attend(s,p,b);
  const money=s.money;
  assert.ok(scheduleSession(s,b));
  assert.ok(!scheduleSession(s,b));
  s.clock=16;
  routines(s);
  assert.equal(p.plan,"Tutoring");
  assert.equal(s.money,money);
  assert.ok(!completeSession(s,b,p));
  walk(p,100);
  resolveVisits(s);
  assert.equal(b.graduates,1);
  assert.equal(b.roll.count,1);
  assert.equal(s.money,money-25);
  const saved=JSON.parse(JSON.stringify(s));
  resolveVisits(saved);
  assert.equal(saved.money,s.money);
  assert.equal(saved.objects.at(-1).graduates,1);
  assert.equal(saved.objects.at(-1).session.served.length,1);
});
test("Evening clinic charges only for attended checkups and respects funds and closing",()=>{
  const {s,b,p}=town("clinic");
  p.health=84;
  assert.ok(scheduleSession(s,b));
  s.clock=18;
  routines(s);
  assert.equal(p.plan,"Evening checkup");
  walk(p,100);
  s.money=10;
  resolveVisits(s);
  assert.equal(p.health,84);
  s.money=40;
  resolveVisits(s);
  resolveVisits(s);
  assert.equal(s.money,15);
  assert.equal(p.health,96);
  s.clock=20;
  assert.equal(sessionState(s,b),"Ended");
  s.money=50;
  assert.ok(scheduleSession(s,b));
  assert.equal(b.session.day,s.day+1);
});
test("Higher level clinics reach distant households, closed clinics stop accepting sessions",()=>{
  const {s,b,p}=town("clinic");
  b.x=35;p.health=69;
  assert.equal(sessionCandidates(s,b).length,0);
  b.level=3;
  assert.equal(sessionCandidates(s,b)[0],p);
  routines(s);
  assert.equal(p.dest,b.id);
  b.cond=0;
  assert.ok(!scheduleSession(s,b));
});
test("Classrooms and separate exam rooms render actual visitors and respect Follow",()=>{
  const view=interiorView();
  for(const type of ["school","university","clinic"]){
    const {s,b,p}=town(type);
    const list=people(s);
    for(const q of list) Object.assign(q,{dest:b.id,path:[],activity:type==="clinic"?"Health check":"In class"});
    const {scene,visible,pages}=view.frame(b,list,10,8,.55,0,list[1]);
    assert.equal(pages,type==="clinic"?2:1);
    assert.ok(visible.some(r=>r.p===list[1]));
    scene.updateMatrixWorld(true);
    scene.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
    assert.ok(!p.classes);
  }
});

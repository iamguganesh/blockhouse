import test from "node:test";
import assert from "node:assert/strict";
import { fresh, make, normalize } from "./src/sim.js";
import {
  newLine,
  routes,
  planLine,
  connectRiders,
  runLines,
} from "./src/transit.js";
import {
  resolveVisits,
  settle,
  walk,
  route,
  facility,
  people,
  routines,
} from "./src/life.js";
import { lifeDay, attend, enroll } from "./src/stories.js";
import { frontage } from "./src/frontage.js";
import { staffing } from "./src/civic.js";
import { payday } from "./src/banking.js";
function setup(kind) {
  const s = fresh(),
    a = make(kind, -10, 3),
    b = make(kind === "busstop" ? "busstand" : kind, 10, 3);
  const road = make("road", 0, 0, 0, 30);
  s.objects.push(a, b, road);
  settle(s);
  return { s, a, b, road, ids: [a.id, b.id] };
}
for (const kind of ["busstop", "metro", "rail"])
  test(
    kind +
      " boards a walker, resumes in transit after save, earns fare and walks last leg",
    () => {
      const { s, a, b, ids } = setup(kind);
      assert(newLine(s, ids));
      const end = { x: 10, z: 7 };
      const p = {
        ...facility(a).entrance,
        plan: "Working",
        start: 1,
        dest: b.id,
      };
      p.path = route(s.objects, p, end);
      const lines = routes(s);
      connectRiders(s, lines, [p]);
      assert(p.ride);
      walk(p, 10);
      runLines(s, lines, [p], null, 0.1);
      assert(p.ride.on);
      const copy = normalize(JSON.parse(JSON.stringify(s)));
      const network = routes(copy);
      for (let i = 0; i < 110 && p.ride; i++)
        runLines(copy, network, [p], null, 0.1);
      assert(!p.ride);
      assert.equal(copy.lines[0].trips, 1);
      assert.equal(copy.money, s.money + copy.lines[0].income);
      walk(p, 10);
      assert.equal(p.z, 7);
    },
  );
test("bus respects road bends and disconnections; no charge for invalid plans", () => {
  const { s, b, ids, road } = setup("busstop");
  b.z = 14;
  const cash = s.money;
  assert(!newLine(s, ids));
  assert.equal(s.money, cash);
  s.objects.push(make("road", 10, 7, Math.PI / 2, 14));
  settle(s);
  const plan = planLine(s, ids);
  assert(plan.legs[0].path.length > 4);
  assert.equal(plan.capacity, 24);
  assert(newLine(s, ids));
  road.cond = 0;
  assert(routes(s)[0].error);
});
test("three stations reverse direction; no extension across locked land", () => {
  const { s, ids } = setup("metro");
  const c = make("metro", 60, 3);
  s.objects.push(c);
  settle(s);
  ids.push(c.id);
  assert(!newLine(s, ids));
  c.x = 30;
  const plan = planLine(s, ids);
  assert.deepEqual(
    plan.legs.map((l) => l.to),
    [1, 2, 1, 0],
  );
  s.money = 0;
  assert(!newLine(s, ids));
});
test("attendance once per day earns diploma then degree and wage premium", () => {
  const s = fresh(),
    h = make("flat", 0, 1),
    school = make("school", 8, 1),
    uni = make("university", -8, 1),
    job = make("company", 6, 12);
  s.objects.push(h, school, uni, job);
  h.units[0].occupied = true;
  settle(s);
  const p = people(s)[0];
  p.age = 15;
  enroll(s);
  s.clock = 8;
  routines(s);
  assert.equal(p.dest, school.id);
  for (let i = 0; i < 8; i++) {
    attend(s, p, school);
    attend(s, p, school);
    s.day++;
  }
  assert.equal(p.classes, 8);
  assert(p.diploma);
  p.age = 18;
  enroll(s);
  assert.equal(p.campus, uni.id);
  for (let i = 0; i < 12; i++) {
    attend(s, p, uni);
    s.day++;
  }
  assert(p.degree);
  staffing(s, [p], true);
  assert.equal(p.job, job.id);
  payday(s);
  assert(h.units[0].account.income >= 163);
});
test("mutual friends can marry and have a child with persistent parents", () => {
  const s = fresh();
  for (const x of [0, 9]) {
    const h = make("flat", x, 0);
    h.units[0].occupied = true;
    s.objects.push(h);
  }
  settle(s);
  const [a, , b] = people(s);
  a.age = b.age = 28;
  a.relations[b.id] = b.relations[a.id] = 18;
  lifeDay(s, () => 0);
  s.day++;
  lifeDay(s, () => 0);
  assert.equal(a.spouse, b.id);
  s.day += 14;
  lifeDay(s, () => 0);
  const baby = people(s).find((p) => p.parents);
  assert.deepEqual(baby.parents, [a.id, b.id]);
  assert.equal(baby.age, 0);
});
test("a widened boulevard moves zoning to the curb and serves the outer lanes", () => {
  const { s, ids, road } = setup("busstop");
  road.wide = true;
  const plan = planLine(s, ids);
  assert.equal(plan.legs[0].path[0].z, 1.61);
  assert.equal(plan.legs[1].path[0].z, -1.61);
  const curb = frontage([road], () => true).filter((c) => c.row === 0);
  assert(curb.some((c) => c.z === -3.9));
  assert(curb.some((c) => Math.abs(c.z - 3.9) < 1e-6));
});
test("closing a stop releases waiting passengers with a route on foot", () => {
  const { s, a, b, ids } = setup("busstop");
  newLine(s, ids);
  const p = {
    ...facility(a).entrance,
    start: 5,
    dest: b.id,
    path: [{ x: 10, z: 7 }],
  };
  connectRiders(s, routes(s), [p]);
  assert(p.ride);
  a.cond = 0;
  connectRiders(s, routes(s), [p]);
  assert(!p.ride);
  assert(p.path.length);
});

test("a student walks to a bus, rides to school and receives class credit", () => {
  const { s, ids } = setup("busstop");
  const home = make("flat", -10, 8, Math.PI),
    school = make("school", 10, 8, Math.PI);
  home.units[0].occupied = true;
  s.objects.push(home, school);
  settle(s);
  const child = people(s)[0];
  child.age = 13;
  enroll(s);
  assert(newLine(s, ids));
  const lines = routes(s);
  s.clock = 8;
  routines(s);
  assert.equal(child.dest, school.id);
  connectRiders(s, lines);
  assert(child.ride);
  for (let i = 0; i < 150; i++) {
    walk(child, 0.28);
    runLines(s, lines, [child], null, 0.1);
  }
  assert.equal(child.rides, 1);
  assert.equal(child.path.length, 0);
  resolveVisits(s);
  assert.equal(child.classes, 1);
});

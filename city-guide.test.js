import test from "node:test";
import assert from "node:assert/strict";
import { report, reportView } from "./src/reports.js";

const pressure = { house: 90, apartment: 90, store: 0, factory: 0, company: 0, farm: 0 };
function town() {
  return {
    peak: 0, satisfaction: 60, census: { population: 0, seeking: 0, employed: 0, capacity: 0 },
    objects: [
      { type: "road", id: 1, cond: 100 },
      { type: "solar", cond: 100, attached: true, capacity: 50 },
      { type: "water", cond: 100, attached: true, capacity: 500 },
    ],
  };
}

test("guide leads beginners from the highway to a serviced home", () => {
  const s = town();
  const pieces = s.objects.splice(0);
  for (const action of ["road", "solar", "water", "house"]) {
    const data = report(s, pressure);
    assert.equal(data.next.action, action);
    for (const page of [0, 1, 2])
      assert.doesNotMatch(reportView(data, page), /undefined|NaN|Infinity/);
    if (pieces.length) s.objects.push(pieces.shift());
  }
  assert.match(reportView(report(s, pressure)), /500 residents to unlock farms/);
  s.objects[1].attached = false;
  assert.equal(report(s, pressure).next.target, s.objects[1]);
});

test("guide prioritizes jobs and existing lots over repeated housing", () => {
  const s = town();
  s.census.seeking = 3;
  assert.equal(report(s, { ...pressure, company: 70 }).next.action, "company");
  s.zones = [{ kind: "house", grid: true, plots: [[0, 0, 0, 1, 1, 1]] }];
  assert.equal(report(s, pressure).next.title, "Let construction finish");
  s.zones[0].plots[0][5] = 99;
  const stalled = report(s, pressure);
  assert.equal(stalled.next.action, "lots");
  assert.match(reportView(stalled, 2), /Street removed/);
  assert.doesNotMatch(reportView(stalled), /data-guide="house"/);
});

test("no zoning shortcut when demand is zero or growth is paused", () => {
  const s = town();
  const quiet = { ...pressure, house: 0, apartment: 0 };
  assert.equal(report(s, quiet).next.action, "services");
  s.satisfaction = 35;
  assert.equal(report(s, quiet).next.action, "finances");
});

test("first town tracks connections and hands off to existing grants", () => {
  const s = town();
  s.awards = { link: { paid: false } };
  const disconnected = report(s, pressure, false);
  assert.equal(disconnected.next.action, "road");
  assert.equal(disconnected.steps[0][1], false);
  assert.match(reportView(disconnected), /Grant ready/);
  s.awards.link.paid = true;
  const home = { type: "flat", cond: 100, connected: true, units: [{}] };
  s.objects.push(home);
  const built = report(s, pressure, true);
  assert.equal(built.next.target, home);
  assert.match(reportView(built), /First town · 4 of 5/);
  s.awards.lease = { paid: false };
  s.census.population = 2;
  s.peak = 2;
  assert.match(reportView(report(s, pressure, true)), /First town · 5 of 5/);
  s.awards.lease.paid = true;
  assert.doesNotMatch(reportView(report(s, pressure, true)), /First town|Grant ready/);
});

test("shop demand opens Stores instead of offering commercial zoning",()=>{
  const s=town();
  const data=report(s,{...pressure,store:100});
  assert.equal(data.next.title,"Place a store");
  assert.match(reportView(data),/data-guide="store">Stores/);
});

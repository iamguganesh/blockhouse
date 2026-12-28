import test from "node:test";
import assert from "node:assert/strict";
import {
  createCity,
  make,
  addFloor,
  apartments,
  normalize,
} from "./src/sim.js";
import { settle } from "./src/life.js";
import { assess } from "./src/wellbeing.js";
import { tiles } from "./src/land.js";
import { report } from "./src/reports.js";
import { growZones } from "./src/zone.js";
import { record, changes, totals } from "./src/census.js";
function metro() {
  const s = createCity();
  s.tiles = tiles.map((t) => t.id);
  s.peak = 99999;
  s.graphics = "low";
  for (let i = 0; i < 8; i++) {
    const x = i * 26 - 90;
    const road = make("road", x, -10, Math.PI / 2, 82);
    s.objects.push(road);
    for (let j = 0; j < 10; j++) {
      const home = apartments(make("flat", x + 5, -44 + j * 7));
      while (home.floors < 10) addFloor(home);
      home.level = 3;
      home.roadId = road.id;
      home.zoned = true;
      for (const u of home.units) u.locals = 25;
      s.objects.push(home);
    }
    for (let j = 0; j < 8; j++)
      s.objects.push(make("company", x - 5, 24 - j * 7));
    const stops = [make("busstop", x - 3, -28), make("busstop", x - 3, 0)];
    s.objects.push(...stops, make("university", x + 5, 28));
    s.lines ??= [];
    s.lines.push({ ids: stops.map((b) => b.id) });
    for (const [i, t] of ["water", "solar", "water", "solar"].entries())
      s.objects.push({ ...make(t, x - 5, -46 + 5 * i), level: 3 });
  }
  settle(s);
  assess(s);
  return s;
}
test("a region of 100,000 keeps its population after reload", () => {
  const s = metro();
  assert.equal(s.census.population, 100000);
  assert.ok(s.census.employed > 0);
  const saved = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(totals(saved).population, 100000);
});
test("demographic trend covers the last seven days", () => {
  const s = createCity();
  record(s, "arrivals", 25);
  s.day += 6;
  record(s, "departures", 2);
  assert.equal(changes(s).net, 23);
  s.day++;
  assert.equal(changes(s).net, -2);
});
test("a serviced plot builds past a blocked neighbour and reports explain the remaining plot", () => {
  const s = createCity();
  const r = make("road", 12, -37, Math.PI / 2, 28);
  const other = make("road", -12, -37, Math.PI / 2, 28);
  s.objects.push(r, other, make("water", 7, -33));
  s.zones = [
    {
      grid: true,
      kind: "house",
      plots: [
        [-17, -35, 0, 3, 3, other.id],
        [17, -35, 0, 3, 3, r.id],
      ],
    },
  ];
  settle(s);
  assess(s);
  assert.equal(report(s).blocked, 2);
  assert.equal(growZones(s, 20), false);
  s.objects.push(make("solar", 7, -40));
  settle(s);
  assess(s);
  assert.equal(report(s).blocked, 1);
  assert.ok(growZones(s, 20));
  assert.equal(s.zones[0].plots[0][0], -17);
  assert.equal(report(s).blocked, 1);
  assert.match(report(s).groups[0].reason, /solar|water|network/);
});

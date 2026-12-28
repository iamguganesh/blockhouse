import {
  schedule,
  serviceStep,
  invalidateRoutes,
  units,
} from "./src/dispatch.js";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, make, normalize, linked, apartments } from "./src/sim.js";
import {
  hire,
  staffing,
  offers,
  accept,
  civicDay,
  startIncident,
  protections,
  rescue,
  slots,
} from "./src/civic.js";
import { people, settle, routines, resolveVisits, walk } from "./src/life.js";
import { elevation, network, snap, accessRoute } from "./src/roads.js";
import { growZones } from "./src/zone.js";
import { model } from "./src/models.js";
import { unlocks } from "./src/config.js";
import { balances, closeMonth } from "./src/progress.js";
function town() {
  const s = fresh(),
    a = apartments(make("flat", 0, 0)),
    shop = make("store", 8, 0);
  for (const u of a.units) u.occupied = true;
  s.objects.push(a, shop);
  settle(s);
  return { s, a, shop };
}
test("one job per resident, automatic recruitment, manual shift and revenue", () => {
  const { s, shop } = town();
  const residents = people(s);
  const factory = make("factory", -7, 0);
  factory.manual = true;
  s.objects.push(factory);
  settle(s);
  assert.ok(hire(shop, residents[0], residents));
  assert.ok(!hire(factory, residents[0], residents));
  staffing(s, residents, true);
  assert.equal(shop.staff, 2);
  assert.equal(factory.staff, 0);
  assert.ok(!hire(shop, residents[3], residents));
  s.clock = 9;
  routines(s);
  for (const p of residents) walk(p, 150);
  resolveVisits(s);
  assert.equal(residents[0].activity, "Working");
  const sales = balances(s).sales;
  civicDay(s, () => 1);
  assert.equal(balances(s).sales, sales + 10);
  s.day = 31;
  closeMonth(s);
  assert.equal(shop.sales, 0);
  s.objects.splice(s.objects.indexOf(shop), 1);
  staffing(s, residents);
  assert.ok(!residents[0].job);
});
test("investors pay once per contract and build after saved construction progress", () => {
  const s = fresh();
  assert.equal(offers(s).length, 0);
  s.peak = 500;
  assert.equal(offers(s).length, 1);
  const before = s.money;
  assert.ok(accept(s, "factory", 0, 0, 0));
  assert.equal(s.money, before + 32000);
  assert.ok(!accept(s, "factory", 0, 0, 0));
  assert.ok(!accept(s, "company", 0, 0, 0));
  assert.equal(growZones(s, 6), false);
  const restored = normalize(JSON.parse(JSON.stringify(s)));
  const building = growZones(restored, 4);
  assert.equal(building.type, "factory");
  assert.equal(slots(building), 16);
  restored.peak = 1500;
  assert.ok(accept(restored, "company", 10, 0, 0));
  assert.equal(slots(growZones(restored, 10)), 24);
});
test("emergencies apply damage once, local services and paid response protect families", () => {
  for (const rule of protections) {
    const { s, a } = town(),
      u = a.units[0],
      before = s.money;
    const service = make(rule.type, 40, 0);
    s.objects.push(service);
    settle(s);
    assert.ok(!startIncident(s, rule, a).safe);
    civicDay(s);
    assert.equal(u.cond, 100 - rule.damage);
    assert.equal(s.money, before - rule.loss);
    startIncident(s, rule, a);
    if (units[rule.type]) {
      assert.ok(!rescue(s));
      s.objects.push(make("road", 17.5, -15, Math.PI / 2, 40));
      // Join town to the horizontal street at the apartment.
      s.objects.push(
        make("road", 0, 5, 0, 36),
        make("road", 17.5, -43.75, Math.PI / 2, 17.5),
      );
      settle(s);
      invalidateRoutes(s);
    }
    assert.ok(rescue(s));
    assert.ok(!rescue(s));
    serviceStep(s, 55);
    assert.ok(s.incident.safe);
    civicDay(s);
    assert.equal(u.cond, 100 - rule.damage);
    service.x = 7;
    startIncident(s, rule, a);
    if (units[rule.type]) {
      invalidateRoutes(s);
      schedule(s);
      assert.ok(!s.incident.safe);
      serviceStep(s, 20);
    }
    assert.ok(s.incident.safe);
    civicDay(s);
    assert.equal(s.money, before - rule.loss * 1.25);
  }
});
test("population gates and rain control the disaster pool", () => {
  const { s } = town();
  s.peak = 9;
  assert.equal(
    civicDay(s, () => 0),
    "",
  );
  s.peak = 90;
  s.weather = "Rain";
  const random = [0, 0.3, 0.98, 0, 0.3];
  civicDay(s, () => random.shift());
  assert.equal(s.incident.risk, "Flood");
  s.weather = "Clear";
  delete s.incident;
  random.push(0, 0.3, 0.98, 0, 0.3);
  civicDay(s, () => random.shift());
  assert.equal(s.incident.risk, "Fire");
});
test("corner highway leaves the centre free and migrates earlier connections", () => {
  const s = fresh();
  const h = s.objects[0];
  assert.ok(Math.abs(h.x * Math.sin(h.a) + h.z * Math.cos(h.a)) > 49);
  assert.equal(h.a, 0);
  assert.equal(snap([h], { x: 10, z: -49 }, 3).z, h.z);
  const old = { ...make("road", 0, -40, 0, 180), fixed: true, highway: true };
  const street = make("road", 0, -32, Math.PI / 2, 16);
  s.objects = [old, street];
  normalize(s);
  normalize(s);
  assert.equal(s.objects.filter((o) => o.highway).length, 1);
  assert.ok(linked(s).has(street));
});
test("flyover connects ramps without a junction at the street underneath", () => {
  const inlet = { ...make("road", -18, 0, 0, 12), fixed: true },
    exit = make("road", 18, 0, 0, 12),
    under = make("road", 0, 0, Math.PI / 2, 15),
    bridge = make("bridge", 0, 0);
  const roads = [inlet, exit, under, bridge];
  const live = linked({ objects: roads });
  assert.ok(live.has(exit));
  assert.ok(!live.has(under));
  assert.equal(elevation(roads, { x: 0, z: 0 }, Math.PI / 2), 3);
  assert.equal(elevation(roads, { x: 0, z: 0 }, 0), 0);
  assert.equal(unlocks.find((o) => o.type === "bridge").unlock, 35000);
});
test("roundabout routes vehicles around its island and models render", () => {
  const roads = [
    { ...make("road", -10, 0, 0, 12.6), fixed: true },
    make("circle", 0, 0),
    make("road", 10, 0, 0, 12.6),
  ];
  const route = accessRoute(network(roads), make("flat", 14, 1));
  assert.ok(route?.some((p) => Math.abs(p.x) < 2 && Math.abs(p.z) > 2));
  for (const type of [
    "bridge",
    "circle",
    "pump",
    "shelter",
    "company",
    "factory",
    "firehouse",
  ])
    assert.ok(model(make(type, 0, 0)).children.length);
});
import {
  distribute,
  neighbourhoodDay,
  totals,
  landfillLimit,
} from "./src/utilities.js";
import { demand } from "./src/sim.js";
test("utilities serve real residents, limited by distance, capacity and condition", () => {
  const { s, a } = town(),
    p = make("solar", 10, 3),
    tower = make("water", 12, 0);
  s.objects.push(p, tower);
  for (let i = 0; i < 4; i++) {
    const b = apartments(make("flat", 10, i * 3));
    b.units.forEach((u) => (u.occupied = true));
    s.objects.push(b);
  }
  settle(s);
  assert.deepEqual(totals(s, "solar"), {
    need: 300,
    received: 200,
    capacity: 200,
  });
  assert.equal(totals(s, "water").received, 7200);
  p.level = 2;
  tower.cond = 0;
  distribute(s);
  assert.equal(totals(s, "solar").received, 300);
  assert.equal(totals(s, "water").received, 0);
  p.x = 40;
  distribute(s);
  assert.equal(a.supplies.solar.received, 0);
});
test("recycling takes priority and full landfills stop accepting waste", () => {
  const { s } = town(),
    land = make("landfill", 9, 3),
    recycle = make("recycling", 20, 0);
  s.objects.push(land, recycle, make("road", 10, 7, 0, 26));
  settle(s);
  schedule(s);
  serviceStep(s, 30);
  assert.equal(land.used, 0);
  assert.equal(recycle.used, 15);
  recycle.cond = 0;
  land.stored = landfillLimit(land) - 7;
  distribute(s);
  s.day++;
  schedule(s);
  serviceStep(s, 30);
  assert.equal(land.used, 7);
  neighbourhoodDay(s, () => 1);
  distribute(s);
  s.day++;
  schedule(s);
  assert.equal(land.used, 0);
  assert.equal(land.stored, 6000);
});
test("factory noise, air filters and setback affect renters and their health", () => {
  const { s, a } = town(),
    f = make("factory", 7, -4);
  s.objects.push(f, make("water", -8, 0), make("recycling", 1, 9));
  settle(s);
  const score = () => demand(s, a, a.units[0]).score;
  const before = score();
  assert.ok(a.environment.noise > 0);
  neighbourhoodDay(s, () => 1);
  assert.ok(people(s)[0].health < 100);
  f.filters = true;
  distribute(s);
  assert.ok(score() > before);
  f.x = 35;
  distribute(s);
  assert.deepEqual(a.environment, { air: 0, noise: 0 });
});
test("school, clinic and memorials change daily routines", () => {
  const { s, a } = town();
  const grave = make("graveyard", -7, 0);
  s.objects.push(make("road", -4, 4, 0, 18));
  s.objects.push(grave, make("school", 0, 9), make("clinic", 1, -8));
  settle(s);
  const [parent, child] = a.units[0].family;
  parent.health = 60;
  parent.age = 77;
  child.age = 12;
  s.clock = 9;
  routines(s);
  assert.equal(child.plan, "In class");
  assert.equal(parent.plan, "Health check");
  assert.ok(!hire(s.objects[2], child, people(s)));
  s.day = 31;
  neighbourhoodDay(s, () => 0);
  assert.equal(grave.memorials?.length || 0, 0);
  schedule(s);
  assert.ok(s.trips.some((t) => t.kind === "hearse"));
  serviceStep(s, 30);
  assert.equal(grave.memorials[0].name, parent.name);
  assert.equal(child.memorial, grave.id);
  s.clock = 15;
  walk(child, 100);
  routines(s);
  assert.equal(child.plan, "Leaving flowers");
  for (const type of [
    "landfill",
    "school",
    "water",
    "solar",
    "graveyard",
    "recycling",
    "clinic",
  ])
    assert.ok(model(make(type, 0, 0)).children.length);
});

test("diagonal saves keep their street entrances and get a single straight highway", () => {
  const s = fresh();
  const old = {
    ...make("road", 35, -35, -Math.PI / 4, 150),
    fixed: true,
    highway: true,
    corner: true,
  };
  const street = make("road", 22, -40, Math.PI / 2, 16);
  s.objects = [old, street];
  normalize(s);
  normalize(s);
  assert.equal(s.objects.length, 3);
  assert.equal(s.objects.find((o) => o.highway).a, 0);
  assert.ok(linked(s).has(street));
  assert.ok(s.objects.find((o) => o.feeder).len < 5);
  s.objects = [{ ...old, fixed: true }];
  normalize(s);
  assert.equal(s.objects.length, 1);
  assert.equal(s.objects[0].a, 0);
});

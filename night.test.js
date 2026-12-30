import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, OrthographicCamera } from "three";
import { nightLights, nightPower, lampRadius } from "./src/night.js";
import { fresh, make, normalize, apartments } from "./src/sim.js";
import { settle, routines, walk, resolveVisits, people } from "./src/life.js";
import { curtains, showing, chair, seatsAt } from "./src/shows.js";
import { requirement } from "./src/progression.js";

test("lighting fades out, skips parked and offscreen cars and reuses two batches", () => {
  const scene = new Scene(),
    cam = new OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
  cam.position.set(0, 24, 10);
  cam.lookAt(0, 0, 0);
  const lights = nightLights(scene);
  const lamp = make("lamp", 1, 0),
    s = { day: 1, clock: 20, vehicles: {}, objects: [lamp] };
  const moving = { x: 0, z: 0, angle: 0 },
    through = {
      net: () => ({ entries: [] }),
      cars: () => [
        moving,
        { ...moving, x: 50 },
        { ...moving, status: "Parked" },
      ],
    };
  const update = (light = 0) => lights.update(s, light, cam, through);
  assert.ok(nightPower(0) > nightPower(0.5) && nightPower(0.5) > nightPower(1));
  update();
  const [cars, street] = scene.children;
  assert.equal(cars.geometry.instanceCount, 5);
  assert.equal(street.geometry.instanceCount, 2);
  const version = street.geometry.attributes.center.version;
  update();
  assert.equal(street.geometry.attributes.center.version, version);
  lamp.level = 3;
  lights.invalidate();
  update();
  assert.ok(lampRadius(lamp) > lampRadius({ level: 1 }));
  assert.ok(
    Math.abs(street.geometry.attributes.shape.getX(1) - lampRadius(lamp)) <
      1e-5,
  );
  lamp.cond = 0;
  lights.invalidate();
  update();
  assert.equal(street.visible, false);
  s.objects = Array.from({ length: 180 }, (_, i) => make("lamp", i, 0));
  lights.invalidate();
  update();
  assert.equal(scene.children.length, 2);
  assert.equal(scene.children[1].geometry.instanceCount, 360);
  update(1);
  assert.ok(scene.children.every((m) => !m.visible));
});

test("night market pays per open hour and actual guest, then closes at 23", () => {
  const s = fresh(),
    o = make("nightmarket", 0, -4),
    h = make("flat", 0, 5, Math.PI);
  apartments(h);
  for (const u of h.units) u.occupied = true;
  s.objects.push(o, h, make("road", 0, 0, 0, 24));
  o.id = "market";
  settle(s);
  s.clock = 17;
  s.meetingDay = 1;
  assert.equal(requirement(o), 200);
  assert.equal(curtains(s), 0);
  s.clock = 20;
  const before = s.money;
  assert.equal(curtains(s), 5);
  routines(s);
  for (const p of people(s)) walk(p, 100);
  resolveVisits(s);
  resolveVisits(s);
  const guests = people(s).filter((p) => p.seat && p.dest === o.id);
  assert.ok(
    guests.length > 0 && guests.every((p) => p.activity.startsWith("Eating ")),
  );
  assert.equal(s.money, before + 5 + guests.length * 3);
  const restored = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(curtains(restored), 0);
  s.clock = 21;
  assert.equal(curtains(s), 5);
  s.clock = 22;
  assert.equal(curtains(s), 5);
  assert.equal(curtains(s), 0);
  s.clock = 23;
  routines(s);
  assert.equal(curtains(s), 0);
  assert.equal(showing(s, o), null);
  assert.ok(people(s).every((p) => p.dest !== o.id));
  for (let level = 1; level <= 3; level++) {
    o.level = level;
    const seats = Array.from({ length: seatsAt(o) }, (_, i) =>
      chair(o, i).join(","),
    );
    assert.equal(new Set(seats).size, seats.length);
  }
});

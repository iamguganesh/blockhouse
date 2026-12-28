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
test("a second highway link provides a through route and local junctions get separate phases", () => {
  const s = town();
  s.objects.push(
    make("road", 18, -40, 0, 16),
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

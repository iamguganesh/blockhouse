import { test } from "node:test";
import assert from "node:assert/strict";
import { createCity, make } from "./src/sim.js";
import { settle } from "./src/life.js";
import { growZones } from "./src/zone.js";
import { capitalCost, taxes } from "./src/economy.js";
import { routeUtilities, updateHarvest } from "./src/grid.js";
import { model } from "./src/models.js";
import { requirement } from "./src/progression.js";
import { report } from "./src/reports.js";
test("farm grows on supplied land and supplies only staffed shops on the local network", () => {
  const s = createCity();
  s.peak = 500;
  const road = make("road", 12, -37, Math.PI / 2, 28),
    other = make("road", -12, -37, Math.PI / 2, 28);
  const shop = make("store", 17, -29),
    remote = make("store", -17, -29);
  s.objects.push(road, other, shop, remote);
  for (const x of [-7, 7])
    s.objects.push(make("water", x, -33), make("solar", x, -40));
  s.zones = [
    { grid: true, kind: "farm", plots: [[17, -38, 0, 5, 5, road.id]] },
  ];
  settle(s);
  const farm = growZones(s, 10, { farm: 100 });
  assert.equal(farm.type, "farm");
  assert.equal(requirement(farm), 500);
  assert.equal(capitalCost(farm), 0);
  assert.ok(model(farm).children.length);
  settle(s);
  shop.staff = remote.staff = farm.staff = 2;
  routeUtilities(s);
  assert.equal(farm.harvest, 24);
  assert.equal(remote.localShare, 0);
  assert.equal(shop.localShare, 1);
  assert.ok(taxes(shop) > taxes(remote));
  assert.equal(
    report(s).rows.find((r) => r.name.startsWith("Produce")).short,
    24,
  );
  s.day = 91;
  updateHarvest(s);
  assert.equal(farm.harvest, 12);
  assert.equal(shop.localShare, 0.5);
  farm.cond = 0;
  routeUtilities(s);
  assert.equal(shop.localShare, 0);
});

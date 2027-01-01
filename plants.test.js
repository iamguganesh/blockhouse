import test from "node:test";
import assert from "node:assert/strict";
import { unlocks, box2 } from "./src/config.js";
import { createCity, make, normalize } from "./src/sim.js";
import { settle } from "./src/life.js";
import { requirement, advance } from "./src/progression.js";
import { capitalCost, operating } from "./src/economy.js";
import { serviceIssue } from "./src/grid.js";
import { model } from "./src/models.js";
for (const [type, threshold] of [
  ["solar", 400],
])
  test(
    type + " regional plant has its own milestone, model and network capacity",
    () => {
      const spec = unlocks.find((o) => o.regional && o.type === type);
      assert.equal(requirement(spec), threshold);
      assert.equal(requirement({ type }), 0);
      const s = createCity();
      advance(s, threshold - 1);
      assert.ok(s.peak < requirement(spec));
      advance(s, threshold);
      advance(s, 10);
      assert.equal(s.peak, threshold);
      const road = make("road", 12, -37, Math.PI / 2, 28),
        plant = { ...make(type, 6, -39), ...spec },
        starter = make(type, 7, -29);
      s.objects.push(
        road,
        plant,
        starter,
        make(type === "water" ? "solar" : "water", 17, -32),
      );
      settle(s);
      assert.equal(plant.attached, true);
      assert.equal(plant.capacity, 5 * starter.capacity);
      assert.equal(capitalCost(plant), 4 * capitalCost(starter));
      assert.equal(operating(s, plant), 4 * operating(s, starter));
      assert.equal(serviceIssue(s, "house", road.id), "");
      assert.equal(box2(plant).w, 8);
      assert.ok(model(plant).children.length);
      const copy = normalize(JSON.parse(JSON.stringify(s)));
      settle(copy);
      assert.equal(
        copy.objects.find((b) => b.regional).capacity,
        plant.capacity,
      );
      plant.cond = 0;
      settle(s);
      assert.equal(plant.capacity, 0);
    },
  );

test("retired plants stay functional in existing cities only",()=>{
  assert.ok(!unlocks.some(o=>o.type==="water" && o.regional));
  const s=createCity();
  s.objects.push(make("road",12,-37,Math.PI/2,28),
    {...make("water",6,-39),regional:true,special:"Water treatment plant"},
    make("water",7,-29));
  const copy=normalize(JSON.parse(JSON.stringify(s)));
  const plant=copy.objects.find(o=>o.regional);
  assert.equal(plant.special,"Regional water supply");
  assert.equal(plant.capacity,5*copy.objects.find(o=>o.type==="water" && !o.regional).capacity);
  assert.ok(plant.capacity>0);
});

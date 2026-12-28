import { test } from "node:test";
import assert from "node:assert/strict";
import { createCity, make, load, save } from "./src/sim.js";
import { settle } from "./src/life.js";
import { assess } from "./src/wellbeing.js";
import { powerMix } from "./src/noise.js";
import { unlocks } from "./src/config.js";
import { requirement } from "./src/progression.js";
test("one save even with old demo URL", async () => {
  const previous = globalThis.location,
    store = globalThis.localStorage;
  try {
    globalThis.location = { search: "?city=quay" };
    let data = {};
    globalThis.localStorage = {
      getItem: (k) => data[k],
      setItem: (k, v) => (data[k] = v),
    };
    const game = await import("./src/sim.js?oldCity");
    const city = createCity();
    assert.ok(game.save(city));
    assert.ok(data["blockhouse-v4"]);
    assert.equal(game.load().money, city.money);
  } finally {
    globalThis.localStorage = store;
    globalThis.location = previous;
  }
});
test("power noise falls with distance and stops on disconnection or breakdown", () => {
  const s = createCity();
  s.peak = 500;
  const home = make("flat", 17, -35),
    plant = make("solar", 17, -41);
  s.objects.push(
    make("road", 12, -34, Math.PI / 2, 34),
    make("water", 7, -33),
    plant,
    home,
  );
  const mood = () => {
    settle(s);
    assess(s);
    return home.satisfaction;
  };
  const near = mood();
  assert.ok(home.environment.powerNoise > 0);
  assert.equal(home.environment.air, 0);
  assert.ok(powerMix(s, home, 1).gain > 0);
  plant.z = -22;
  assert.ok(mood() > near);
  assert.equal(powerMix(s, home, 1).gain, 0);
  const gen = unlocks.find((o) => o.generator);
  assert.equal(requirement(gen), 500);
  Object.assign(plant, gen);
  mood();
  assert.ok(home.environment.noise > 0);
  plant.z = -41;
  assert.ok(mood() < near);
  plant.cond = 0;
  mood();
  assert.equal(home.environment.noise, 0);
  assert.equal(powerMix(s, home, 1).gain, 0);
  plant.cond = 100;
  plant.x = 21;
  mood();
  assert.equal(home.environment.noise, 0);
});

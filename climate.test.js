import test from "node:test";
import assert from "node:assert/strict";
import { seasonIndex,forecast, outlook, sky, wet } from "./src/climate.js";
import {
  bankDistance,
  riverZ,
  roadToPier,
  openPier,
  ferryTrip,
  quay,
  pierFee,
} from "./src/river.js";
import { fresh, make, normalize, linked } from "./src/sim.js";
import { balances, closeMonth } from "./src/progress.js";
import { route } from "./src/life.js";

test("seasons rotate and hourly forecasts survive reload", () => {
  assert.deepEqual(
    [1, 61, 121, 181, 241, 301, 361].map((d) => sky(d, 12).season),
    ["Spring", "Summer", "Monsoon", "Autumn","Frost","Winter", "Spring"],
  );
  assert.ok(sky(61, 6).light > sky(301, 6).light);
  assert.equal(sky(31, 23).phase, "Night");
  assert.equal(forecast(301, 6), "Snow");
  assert.ok(wet(forecast(301, 8)));
  for (let d = 1; d <= 120; d++)
    for (let h = 0; h < 24; h++)
      assert.equal(forecast(d, h), forecast(d, h + 0.999));
});
test("rain has cloud cover, short showers and dry days between fronts", () => {
  const totals = [0,0,0,0,0,0];
  let duration = 0, lastDay = -10, previous = "Clear";
  const firstYear = [];
  for (let d = 1; d <= 1200; d++) {
    for (let h = 0; h < 24; h++) {
      const weather = forecast(d,h);
      if (d <= 120) firstYear.push(weather);
      if(seasonIndex(d)===4){ previous="Clear"; continue; }
      if (weather === "Rain") {
        if (!duration) {
          assert.equal(previous,"Cloudy");
          assert.ok(d - lastDay >= 2);
          totals[seasonIndex(d)]++;
        }
        lastDay = d;
        assert.ok(++duration <= 6);
      } else if (duration) {
        assert.equal(weather,"Cloudy");
        duration = 0;
      }
      previous = weather;
    }
  }
  assert.ok(totals[0] > totals[1] && totals[2] > totals[1] && totals[1] > 0);
  assert.equal(totals[3],0);
  // Revisit the first year after the season cache has rolled over.
  firstYear.forEach((w,i)=>assert.equal(forecast(1+Math.floor(i/24),i%24),w));
});

test("outlook shows short showers and their end across midnight", () => {
  for (let d=1; d<=120; d++) {
    const changes=outlook(d,18.5);
    let current=forecast(d,18);
    for(let h=19;h<=42;h++) {
      const next=changes[0];
      if (next && next.hour===h%24 && next.tomorrow===(h>=24))
        current=changes.shift().weather;
      assert.equal(current,forecast(d+Number(h>=24),h%24));
    }
    assert.equal(changes.length,0);
  }
});

test("river is continuous, dry land replaces old ponds, walkers use crossings", () => {
  for (let x = -162; x <= 162; x++) assert.ok(bankDistance(x, riverZ(x)) < 0);
  assert.ok(bankDistance(-28, 20) > 0);
  const start = { x: 0, z: 37 },
    end = { x: 0, z: 53 };
  assert.equal(route([], start, end), null);
  const bridge = make("road", 0, 45, Math.PI / 2, 20);
  assert.ok(route([bridge], start, end)?.length);
});
test("regional ferries require a live street, pay once per call and settle once", () => {
  const s = fresh(),
    money = s.money;
  s.objects.push(
    make("road", quay.x, (quay.z - 2 - 51) / 2, -Math.PI / 2, quay.z - 2 + 51),
  );
  assert.ok(roadToPier(linked(s)));
  assert.equal(openPier(s, true), false);
  s.peak = 1500;
  assert.equal(openPier(s, false), false);
  assert.ok(openPier(s, true));
  s.clock = 6;
  s.weather = "Fog";
  assert.equal(ferryTrip(s, 15, true), 0);
  s.weather = "Clear";
  const first = ferryTrip(s, 15, true);
  assert.ok(first > 0);
  assert.equal(s.pier.city, 0);
  const copy = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(ferryTrip(copy, 15, true), 0);
  copy.clock = 10;
  assert.equal(ferryTrip(copy, 15, false), 0);
  const second = ferryTrip(copy, 15, true);
  assert.ok(second > 0);
  assert.equal(copy.pier.city, 1);
  const b = balances(copy);
  copy.day = 31;
  closeMonth(copy);
  assert.equal(copy.money, money - pierFee + first + second - b.upkeep);
  assert.equal(copy.statements[0].ferries, first + second);
  assert.equal(balances(copy).ferries, 0);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, make } from "./src/sim.js";
import { people, settle, routines, resolveVisits, walk } from "./src/life.js";
import { shuttle, conversation } from "./src/community.js";
test("an empty neighbourhood gets its first family from the highway", () => {
  const s = fresh();
  assert.deepEqual(
    s.objects.map((o) => o.type),
    ["road"],
  );
  assert.equal(people(s).length, 0);
  assert.ok(s.objects[0].highway);
  assert.ok(!s.objects[0].gate);
  const home = make("flat", 0, -4);
  home.units[0].expected = true;
  s.objects.push(home);
  settle(s);
  shuttle(s, 2);
  assert.equal(people(s).length, 0);
  shuttle(s, 1);
  const family = people(s);
  assert.equal(family.length, 2);
  for (const p of family) {
    assert.equal(p.activity, "Moving in");
    walk(p, 100);
  }
  resolveVisits(s);
  assert.ok(family.every((p) => p.activity === "Home"));
  s.clock = 17;
  routines(s);
  for (const p of family) walk(p, 100);
  resolveVisits(s);
  assert.ok(family.every((p) => p.seat && p.activity === "Talking"));
  assert.ok(s.chat.question && s.chat.reply);
  assert.notEqual(s.chat.speaker, s.chat.listener);
});
test("night conversations rotate without immediate repeats", () => {
  const s = fresh();
  s.clock = 21;
  const lines = new Set();
  for (let i = 0; i < 7; i++)
    lines.add(conversation(s, "shore", { id: 1 }, { id: 2 }).question);
  assert.equal(lines.size, 7);
});

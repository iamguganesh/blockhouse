import test from "node:test";
import assert from "node:assert/strict";
import { planMeetup, meetFriends } from "./src/stories.js";

test("friends schedule one outing and receive one mood boost after meeting", () => {
  const a = { id: 1, name: "Ana", relations: { 2: 12 }, mood: 0 };
  const b = { id: 2, name: "Dev", relations: { 1: 9 }, mood: 19 };
  const park = { id: 8 };
  planMeetup(a, b, park, 4);
  assert.ok(!a.meetup);
  b.relations[1]++;
  planMeetup(a, b, park, 4);
  planMeetup(a, b, { id: 11 }, 4);
  assert.equal(a.meetup.place, 8);
  meetFriends(a, b, park, 5, 15);
  meetFriends(a, b, { id: 11 }, 5, 16);
  assert.equal(a.mood, 0);
  meetFriends(a, b, park, 5, 16);
  meetFriends(a, b, park, 5, 17);
  assert.equal(a.mood, 3);
  assert.equal(b.mood, 20);
  assert.equal(a.story.length, 2);
});

import { laneGap, obstructed } from "./spacing.js";
import { atDistance, elevation } from "./roads.js";
import { stopGap } from "./junctions.js";
import { record } from "./census.js";
import { unhappy } from "./wellbeing.js";
import { wet } from "./climate.js";
import { local, contains, homes, settle, facility, route } from "./life.js";
import { riverZ, halfWidth } from "./river.js";
export const meetingPlaces = Array.from({ length: 18 }, (_, i) => {
  const x = (Math.floor(i / 2) - 4) * 10;
  return {
    id: "shore" + i,
    type: "shore",
    x,
    z: riverZ(x) + (i % 2 ? 1 : -1) * (halfWidth + 1.8),
    cond: 100,
    level: 1,
  };
});
import { accessRoute, network, dist } from "./roads.js";
export function vanPose(bus, time = bus.time) {
  const returning = time > 4;
  const path = returning && bus.outbound ? bus.outbound : bus.path;
  const fraction =
    returning && bus.outbound
      ? (time - 4) / 4
      : Math.min(1, time / 3, (8 - time) / 4);
  const p = atDistance(
    path,
    Math.max(
      0,
      (returning && bus.outbound ? bus.outLength : bus.length) * fraction,
    ),
  );
  return {
    ...p,
    angle:
      p.angle +
      (returning && bus.outbound
        ? 0
        : Math.PI * Math.min(1, Math.max(0, time - 3))),
    scale: 0.86,
  };
}
export function shuttle(s, dt, signals) {
  if (!s.community) return;
  if (!s.shuttle && !s.objects.some((o) => o.units?.some((u) => u.expected)))
    return;
  const first = !s.shuttle ? homes(s).find(({ u }) => u.expected) : null;
  if (!s.shuttle && !first) return;
  if (!s.shuttle) {
    const graph = network(s.objects),
      path = accessRoute(graph, first.o);
    if (
      s.satisfaction < unhappy ||
      first.o.satisfaction < unhappy ||
      first.o.abandoned ||
      (first.o.zoned && !path)
    ) {
      delete first.u.expected;
      return;
    }
    const route = path || [
      { x: 18, z: 2.5 },
      { x: 4, z: 2.5 },
    ];
    const length = route
      .slice(1)
      .reduce((sum, p, i) => sum + dist(p, route[i]), 0);
    s.shuttle = {
      path: route,
      outbound: path ? accessRoute(graph, first.o, true) : null,
      length,
      time: 0,
      id: first.o.id,
      room: first.o.units.indexOf(first.u),
    };
  }
  const bus = s.shuttle;
  if (bus.outbound)
    bus.outLength ??= bus.outbound
      .slice(1)
      .reduce((sum, p, i) => sum + dist(p, bus.outbound[i]), 0);
  if (signals && bus.path?.length > 1 && bus.length) {
    const traffic = [
      ...(signals.visitors || []).filter((v) => v !== signals.van),
      ...(signals.buses || []),
      ...(s.trips || []),
      ...Object.values(s.vehicles || {}).filter(
        (c) => c.status === "Arriving" || c.status === "Leaving",
      ),
    ];
    let remaining = dt;
    while (remaining > 0 && bus.time < 8) {
      const pose = vanPose(bus);
      pose.lift = pose.rise || elevation(s.objects, pose, pose.angle);
      if (bus.time >= 3 && bus.time < 4) {
        const inc = Math.min(4 - bus.time, remaining);
        bus.time += inc;
        remaining -= inc;
        continue;
      }
      const rate = bus.length / (bus.time < 3 ? 3 : 4);
      const gap = Math.min(
        laneGap(pose, traffic),
        stopGap(signals, pose, Math.sin(pose.angle), Math.cos(pose.angle)),
      );
      const increment = Math.min(
        remaining,
        0.25 / rate,
        gap / rate,
        (bus.time < 3 ? 3 : 8) - bus.time,
      );
      if (
        increment < 1e-8 ||
        obstructed(pose, vanPose(bus, bus.time + increment), traffic)
      )
        break;
      bus.time += increment;
      remaining -= increment;
    }
    if (bus.time < 8) {
      const pose = vanPose(bus);
      signals.van = {
        ...pose,
        lift: pose.rise || elevation(s.objects, pose, pose.angle),
      };
    } else signals.van = null;
  } else bus.time += dt;
  if (bus.time >= 3 && !bus.dropped) {
    bus.dropped = true;
    const home = s.objects.find((o) => o.id === bus.id);
    const unit = home?.units?.[bus.room ?? 0];
    if (unit?.expected && !unit.occupied) {
      const o = home,
        u = unit;
      if (
        s.satisfaction < unhappy ||
        o.satisfaction < unhappy ||
        o.abandoned ||
        (o.zoned && !accessRoute(network(s.objects), o))
      ) {
        delete u.expected;
        return;
      }
      const start = bus.path?.at(-1) || { x: 4, z: 1.15 };
      const path = route(s.objects, start, facility(o).entrance);
      if (path) {
        delete u.expected;
        u.occupied = true;
        if (s.economy)
          u.newFamilySize =
            2 + Math.floor(Math.random() * (o.floors > 1 ? 3 : 4));
        settle(s);
        if (s.economy) record(s, "arrivals", u.family.length);
        u.family.forEach((p, i) =>
          Object.assign(p, start, {
            x: start.x + i * 0.55,
            dest: o.id,
            plan: "Home",
            home: o.id,
            activity: "Moving in",
            path: path.slice(),
            movingIn: true,
            history: [],
            weather: s.weather,
            why: "Finding the new front door",
          }),
        );
        return u.family[0].name + " moved in";
      }
      delete u.expected;
      return "Clear the route from the road to the front door";
    }
  }
  if (bus.time >= 8) delete s.shuttle;
}
const lines = {
  shore: [
    [
      "Did you see that ripple?",
      "Yes! I thought it was a leaf until it swam away.",
    ],
    ["The water looks like glass today.", "Give me a pebble and five seconds."],
    ["I brought crumbs for the ducks.", "They seem to have brought friends."],
    ["Can you hear the frogs?", "One of them has excellent timing."],
  ],
  road: [
    [
      "Which way is the shortcut?",
      "Past the bend. Unless we want the scenic route.",
    ],
    ["Is that the last car home?", "I think someone is still out buying milk."],
    ["Who taught you to ride a bike?", "My sister. And a very patient hedge."],
    ["Walk another block?", "Only if you finish that story."],
  ],
  bench: [
    ["Is this seat taken?", "Only by my bag. Come sit."],
    ["You saved my spot!", "You owe me the next cup of tea."],
    ["What are you reading?", "A mystery. I suspect everyone."],
    ["Five more minutes?", "That’s what we said half an hour ago."],
  ],
  evening: [
    ["Look at the colour of that sky.", "It was peach just a minute ago."],
    ["Can you smell dinner?", "I was hoping that was coming from your place."],
    ["Tea before we head back?", "Yes, and this time I’m paying."],
  ],
  night: [
    ["I can see three stars.", "Four. Look just above the roof."],
    ["It’s quiet enough to hear my watch.", "That’s a cricket, I think."],
    ["Still awake too?", "I wanted one more walk before bed."],
  ],
  any: [
    ["How’s the new place?", "The morning light sold me on it."],
    [
      "Have you met the neighbours yet?",
      "Yes. They lent me a ladder before I knew their names.",
    ],
    ["What would you plant here?", "Jasmine. You’d smell it all the way home."],
    ["Remember the day we moved in?", "I still have a box I haven’t opened."],
    [
      "Do you miss the old street?",
      "Sometimes. But I like who lives on this one.",
    ],
  ],
};
export function conversation(s, place, a, b) {
  const pool = [
    ...(lines[place] || []),
    ...lines.any,
    ...(s.clock >= 20 ? lines.night : s.clock >= 17 ? lines.evening : []),
  ];
  const recent = (s.recentLines ??= []);
  const options = pool.filter((pair) => !recent.includes(pair[0]));
  const choices = options.length
    ? options
    : pool.filter((pair) => pair[0] !== recent[0]);
  const [question, reply] = choices[Math.floor(Math.random() * choices.length)];
  recent.unshift(question);
  recent.length = Math.min(6, recent.length);
  const first = Math.random() < 0.5 ? a : b;
  return {
    speaker: first.id,
    listener: first === a ? b.id : a.id,
    question,
    reply,
    start: s.day * 24 + s.clock,
  };
}

// Neighbours choose an accessible spot and walk there separately.
export function rendezvous(s, residents) {
  if (
    !s.community ||
    s.festival?.status === "live" ||
    wet(s.weather) ||
    s.clock < (s.day === 1 || s.streetEvent?.kind==="fair" ? 16 : 16 + (s.day % 5)) ||
    s.clock >= 22 ||
    s.meetingDay === s.day
  )
    return;
  const ready = residents.filter(
    (p) =>
      !p.ride && !p.shopCar &&
      p.plan !== "Ice cream date" && p.plan !== "Street maintenance" &&
      p.warnedNight !== s.day &&
      !s.objects.some(
        (o) =>
          o.id === p.dest && o.show?.stamp === s.day * 24 + Math.floor(s.clock),
      ) &&
      !(p.age < 6) &&
      !p.movingIn &&
      p.history,
  );
  if (ready.length < 2) return;
  const a = ready.find(p=>p.lonely) || ready[Math.floor(Math.random() * ready.length)];
  const b = ready
    .filter((q) => q !== a)
    .sort((u, v) => (a.relations[v.id] || 0) - (a.relations[u.id] || 0))[0];
  const spots = [
    ...s.objects.filter(
      (o) => !o.highway && ["bench", "road"].includes(o.type) && o.cond > 0,
    ),
    ...meetingPlaces,
  ];
  const average = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
  const ranked = spots
    .map((o) => {
      const road = o.type === "road";
      const dx = average.x - o.x,
        dz = average.z - o.z;
      const t = Math.max(
        -o.len / 2 + 1,
        Math.min(o.len / 2 - 1, dx * Math.cos(o.a) - dz * Math.sin(o.a)),
      );
      const place = road ? local(o, t, 1.43) : o;
      const distance = Math.hypot(average.x - place.x, average.z - place.z);
      return {
        o,
        t,
        distance,
        score:
          distance * 0.4 +
          Math.random() * 6 +
          (o.id === s.lastSpot ? 11 : 0) +
          (s.streetEvent?.kind==="fair" && o.id===s.streetEvent.road ? -30 : road ? 6 : 0),
      };
    })
    .filter((x) => x.distance < (x.o.type === "shore" ? 44 : 33))
    .sort((u, v) => u.score - v.score);
  for (const { o, t } of ranked) {
    const destinations = [-0.34, 0.34].map((d) =>
      o.type === "bench"
        ? facility(o).entrance
        : o.type === "road"
          ? local(o, t + d, 1.43)
          : { x: o.x + d, z: o.z },
    );
    const trips = [a, b].map((p, i) => {
      const origin = s.objects.find((v) => v.id === p.dest);
      const start =
        origin && !origin.len && contains(origin, p)
          ? facility(origin).entrance
          : { x: p.x, z: p.z };
      return { start, path: route(s.objects, start, destinations[i]) };
    });
    if (trips.some((t) => !t.path)) continue;
    s.meetingDay = s.day;
    s.lastSpot = o.id;
    const until =
      s.day * 24 +
      Math.min(
        22,
        Math.floor(s.clock) +
          3 +
          Math.ceil(Math.max(...trips.map((t) => t.path.length)) / 12),
      );
    [a, b].forEach((p, i) => {
      const { start, path } = trips[i];
      Object.assign(p, start, {
        dest: o.id,
        activity: "Walking",
        plan: "Meeting " + (i ? a : b).name,
        why:
          o.type === "shore"
            ? "A riverside walk"
            : o.type === "bench"
              ? "Catching up on the bench"
              : "A roadside chat",
        path,
        seat: false,
        partner: null,
        until,
        meeting: until,
        chosen: s.day * 24 + Math.floor(s.clock),
        start: s.day * 24 + s.clock,
      });
    });
    return;
  }
}

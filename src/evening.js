import { seasonIndex, wet } from "./climate.js";
import { local, contains, facility, route } from "./life.js";
import { remember } from "./stories.js";

export const dessertNight = (s) =>
  s.clock >= 19 && s.clock < 22 && seasonIndex(s.day) !== 3 && !wet(s.weather);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const occupied = (o) => o.units?.some((u) => u.occupied) && o.cond > 0;
const flavours = ["mango", "pistachio", "strawberry", "chocolate"];
const lines = [
  ["Try my mango scoop?", "Only if you try mine!"],
  ["Another walk before we go?", "Just us and the streetlights."],
  ["Same place next week?", "It's a date."],
  ["You’ve got some on your nose.", "And you stole my last bite!"],
];

// Reserve a clear curb by an occupied building. Temporary vendors are
// never added to the player's permanent lots or construction budget.
export function planCart(s) {
  if (!dessertNight(s)) {
    delete s.cart;
    return;
  }
  const roads = s.objects.filter(
    (o) =>
      o.type === "road" && !o.highway && !o.ring && o.cond > 0 && o.len >= 5,
  );
  if (
    s.cart?.day === s.day &&
    roads.some((o) => o.id === s.cart.road) &&
    s.objects.some((o) => o.id === s.cart.home && occupied(o))
  )
    return;
  delete s.cart;
  const homes = s.objects.filter(occupied);
  for (let i = 0; i < Math.min(homes.length, 12); i++) {
    const h = homes[(i + s.day - 1) % homes.length],
      door = facility(h).entrance;
    for (const r of roads) {
      const c = Math.cos(r.a),
        sn = Math.sin(r.a);
      const x = door.x - r.x,
        z = door.z - r.z,
        u = x * c - z * sn,
        v = x * sn + z * c;
      if (Math.abs(u) > r.len / 2 + 1 || Math.abs(v) > 5) continue;
      const sign = v < 0 ? -1 : 1,
        edge = r.wide ? 2.54 : 1.44;
      for (const shift of [1.75, -1.75, 0, 3, -3]) {
        const t = u + shift;
        if (Math.abs(t) > r.len / 2 - 2) continue;
        if (Math.abs(t + (shift >= 0 ? 2.21 : -2.21)) > r.len / 2 - 0.4) continue;
        const point = local(r, t, sign * edge);
        const spots = [1.23, 2.21].map((k) =>
          local(r, t + (shift >= 0 ? k : -k), sign * edge),
        );
        if (
          s.objects.some(
            (o) =>
              o !== r &&
              [point, ...spots].some((p) => contains(o, p, o.len ? 0.4 : 0.25)),
          )
        )
          continue;
        s.cart = {
          ...point,
          a: r.a + (sign > 0 ? Math.PI : 0),
          road: r.id,
          home: h.id,
          spots,
          day: s.day,
          flavour: flavours[(s.day - 1) % flavours.length],
        };
        return;
      }
    }
  }
}

export function eveningTrips(s, map, launch) {
  if (!s.community) return;
  planCart(s);
  const cart = s.cart;
  const patrol =
    s.clock >= 21 &&
    s.clock < 23 &&
    // One reproducible draw per night, including after a reload.
    Math.abs(Math.sin(s.day * 12.9898) * 43758.5453) % 1 > 0.4 &&
    s.patrolDay !== s.day;
  const delivery = cart && s.clock < 21 && s.vanDay !== s.day;
  if (!patrol && !delivery) return;
  for (const kind of ["icecream", "patrol"]) {
    const police = kind === "patrol";
    if (!(police ? patrol : delivery) || s.trips?.some((t) => t.kind === kind))
      continue;
    const targets = s.objects
      .filter(occupied)
      .sort((a, b) => (cart ? distance(a, cart) - distance(b, cart) : 0));
    let attempts = 0;
    for (const base of s.objects) {
      if (attempts >= 8) break;
      if (
        !base.cond ||
        !(police
          ? base.type === "security"
          : ["store", "nightmarket"].includes(base.type) && !base.abandoned)
      )
        continue;
      let path;
      const target = targets.find(
        (o) =>
          distance(base, o) > 3 &&
          (police || distance(base, o) < 90) &&
          attempts++ < 8 &&
          (path = map()(base, o))?.length > 1,
      );
      if (!target) continue;
      const t = launch(s, kind, base, target, path);
      t.shift = s.day;
      if (police) s.patrolDay = s.day;
      else s.vanDay = s.day;
      break;
    }
  }
}

export function arrangeDate(s, residents, pathTo) {
  if (!s.community) return;
  planCart(s);
  const cart = s.cart;
  if (
    !cart ||
    cart.pair ||
    s.dateDay === s.day ||
    s.clock >= 21 ||
    s.festival?.status === "live"
  )
    return;
  const adults = residents.filter(
    (p) =>
      p.age >= 18 &&
      !p.movingIn &&
      !p.ride &&
      (!(p.meeting >= s.day * 24 + Math.floor(s.clock)) || p.partner) &&
      p.plan !== "Working" &&
      distance(p, cart) < 25,
  );
  const pairs = [];
  for (const a of adults)
    for (const b of adults) {
      if (a.id >= b.id) continue;
      const married = a.spouse === b.id && b.spouse === a.id;
      if (
        (a.meeting && a.partner !== b.id) ||
        (b.meeting && b.partner !== a.id)
      )
        continue;
      if (
        !married &&
        (a.spouse ||
          b.spouse ||
          a.home === b.home ||
          !a.home ||
          !b.home ||
          Math.abs(a.age - b.age) > 15 ||
          a.parents?.includes(b.id) ||
          b.parents?.includes(a.id) ||
          a.parents?.some((id) => b.parents?.includes(id)))
      )
        continue;
      const bond = (a.relations[b.id] || 0) + (b.relations[a.id] || 0);
      if (!married && bond < 0) continue;
      pairs.push({
        a,
        b,
        score:
          (married ? 200 : 0) +
          bond -
          distance(a, cart) -
          distance(b, cart) +
          ((a.id * 7 + b.id * 3 + s.day * 11) % 17),
      });
    }
  for (const { a, b } of pairs.sort((a, b) => b.score - a.score).slice(0, 4)) {
    const trips = [a, b].map((p, i) => {
      const origin = s.objects.find((o) => o.id === p.dest);
      const start =
        origin && !origin.len && contains(origin, p)
          ? facility(origin).entrance
          : { x: p.x, z: p.z };
      return { start, path: pathTo(start, cart.spots[i]) };
    });
    if (trips.some((t) => !t.path)) continue;
    cart.pair = [a.id, b.id];
    s.dateDay = s.day;
    for (const [i, p] of [a, b].entries()) {
      const q = i ? a : b;
      delete p.meeting;
      Object.assign(p, trips[i].start, {
        path: trips[i].path,
        dest: cart.road,
        activity: "Walking",
        plan: "Ice cream date",
        why: "Meeting " + q.name + " for " + cart.flavour + " ice cream",
        seat: false,
        partner: null,
        chosen: s.day * 24 + Math.floor(s.clock),
        until: s.day * 24 + 21,
      });
    }
    break;
  }
}
export function serveDate(s, residents) {
  const cart = s.cart;
  if (!cart?.pair || !dessertNight(s)) return;
  const pair = cart.pair.map((id) => residents.find((p) => p.id === id));
  if (
    pair.some((p) => p?.plan !== "Ice cream date" || p.path?.length || !p.path)
  )
    return;
  for (const [i, p] of pair.entries()) {
    const q = pair[1 - i];
    p.partner = q.id;
    p.activity = "Eating ice cream";
    if (cart.served) continue;
    p.relations[q.id] = Math.min(100, (p.relations[q.id] || 0) + 4);
    p.mood = Math.min(20, (p.mood || 0) + 3);
    remember(p, s.day, "Shared " + cart.flavour + " ice cream with " + q.name);
  }
  if (cart.served) return;
  cart.served = true;
  const [question, reply] = lines[(s.day - 1) % lines.length];
  s.chat = {
    speaker: pair[0].id,
    listener: pair[1].id,
    question,
    reply,
    start: s.day * 24 + s.clock,
    date: true,
  };
}

// A neighbourhood reminder is local to the passing cruiser. Never pull
// people off transit or interrupt work, an emergency or a trip home.
export function patrolPass(s, t, residents) {
  if (t.queued || t.done || s.clock < 21 || s.day !== t.shift) return;
  const e = s.incident;
  if (e?.service === "security" && !e.safe && s.clock >= (e.opens || 0)) {
    const target = s.objects.find((o) => o.id === e.target);
    if (target && distance(target, t) < 5) {
      e.safe = true;
      e.response = "Night patrol on scene";
    }
  }
  for (const p of residents) {
    if (
      p.ride ||
      p.movingIn ||
      distance(t, p) > 5 ||
      ["Home", "Sheltering", "Working", "Blocked"].includes(p.activity) ||
      ["Home", "Sheltering", "Working"].includes(p.plan) ||
      p.warnedNight === s.day
    )
      continue;
    const home = s.objects.find((o) => o.id === p.home);
    if (!home) continue;
    const at = s.objects.find((o) => o.id === p.dest);
    if (
      at &&
      !at.len &&
      contains(at, p) &&
      !["park", "bench", "nightmarket"].includes(at.type)
    )
      continue;
    const start = at && !at.len && contains(at, p) ? facility(at).entrance : p;
    const path = route(s.objects, start, facility(home).entrance, 0.12, 2000);
    if (!path) continue;
    delete p.meeting;
    Object.assign(p, {
      x: start.x,
      z: start.z,
      partner: null,
      path,
      plan: "Home",
      dest: home.id,
      seat: false,
      activity: "Walking",
      why: "Asked to head home by the night patrol",
      warnedNight: s.day,
      until: s.day * 24 + 24,
    });
    if (!t.message) {
      t.message = [
        "It's late. Please head home safely.",
        "Time to head inside, folks.",
        "Please make your way home now.",
      ][s.day % 3];
      t.spoke = s.clock;
    }
  }
}

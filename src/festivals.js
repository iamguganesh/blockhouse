import { receipt } from "./commerce.js";
function festivalCash(s, amount) {
  s.money += amount;
  if (s.economy?.month) {
    receipt(s, "festival", amount);
    const m = s.economy.month;
    m.events = (m.events || 0) + amount;
  }
}
import { wet } from "./climate.js";
export const permitUnlocks = [
  { unlock: 3000, special: "Street festivals" },
  { unlock: 5000, special: "Citywide festivals" },
];
const themes = [
  "Lantern Night",
  "Harvest Fair",
  "Street Dance",
  "Festival of Colours",
  "Summer Lights",
];
const eligible = (o) =>
  o.type === "road" && !o.highway && !o.fixed && o.cond > 0 && o.len >= 4;
const pick = (list, random) => list[Math.floor(random() * list.length)];
export function proposal(s, residents, random = Math.random) {
  if (
    !(s.peak >= permitUnlocks[0].unlock) ||
    s.festival ||
    s.day < (s.nextFestival || 0)
  )
    return;
  const roads = s.objects.filter(eligible);
  const adults = residents.filter((p) => p.age >= 18);
  if (!roads.length || !adults.length) return;
  const city =
    s.peak >= permitUnlocks[1].unlock && (!s.cityOffered || random() < 0.45);
  if (city) s.cityOffered = true;
  const host = pick(adults, random);
  const home = s.objects.find((o) => o.id === host.home) || host;
  roads.sort(
    (a, b) =>
      Math.hypot(a.x - home.x, a.z - home.z) -
      Math.hypot(b.x - home.x, b.z - home.z),
  );
  const first = roads[0];
  const sites = [first];
  if (city)
    while (sites.length < Math.min(4, roads.length)) {
      const distance = (o) =>
        Math.min(...sites.map((b) => Math.hypot(b.x - o.x, b.z - o.z)));
      sites.push(
        roads
          .filter((o) => !sites.includes(o))
          .sort((a, b) => distance(b) - distance(a))[0],
      );
    }
  const title = pick(
    themes.filter((t) => t !== s.lastFestival?.title),
    random,
  );
  return (s.festival = {
    title,
    city,
    organizer: host.id,
    host: host.name,
    sites: sites.map((o) => o.id),
    status: "request",
    day: s.day + 3,
    fee: (city ? 5 : 1) * (2000 + 250 * Math.floor(random() * 5)),
    guests: [],
  });
}
export function expense(f, category, level) {
  return (
    (f.city ? 5 : 1) *
    (category === "safety" ? [250, 750, 1500] : [0, 500, 1100])[level]
  );
}
export function budget(f, safety, publicity) {
  const cost =
    expense(f, "safety", safety) + expense(f, "publicity", publicity);
  return {
    cost,
    net: f.fee - cost,
    turnout: [0.28, 0.55, 0.87][publicity],
    risk: Math.max(2, [36, 13, 2][safety] + publicity * 9 - safety * 5),
  };
}
export function decide(s, f, approve, safety = 1, publicity = 1) {
  if (!f || s.festival !== f || f.status !== "request" || s.day >= f.day)
    return false;
  if (!approve) {
    delete s.festival;
    s.nextFestival = s.day + 5;
    return true;
  }
  if (![safety, publicity].every((n) => [0, 1, 2].includes(n))) return false;
  const plan = budget(f, safety, publicity);
  if (plan.net < 0 && s.money + plan.net < 0) return false;
  festivalCash(s, plan.net);
  Object.assign(f, plan, { safety, publicity, status: "booked" });
  return true;
}
function finish(s, f, result) {
  s.lastFestival = {
    title: f.title,
    result,
    day: s.day,
    count: f.guests.length,
    net: f.net || 0,
  };
  s.nextFestival = s.day + (f.city ? 14 : 9);
  delete s.festival;
  return result;
}
export function advanceFestival(s, residents, random = Math.random) {
  const f = s.festival;
  if (!f) {
    const request = proposal(s, residents, random);
    if (request) return request.host + " requests a festival permit";
    return;
  }
  f.sites = f.sites.filter((id) =>
    s.objects.some((o) => o.id === id && eligible(o)),
  );
  if (!f.sites.length) {
    if (f.net) festivalCash(s, -f.net);
    f.net = 0;
    return finish(s, f, "Venue lost · permit cancelled");
  }
  if (s.day < f.day) return;
  if (f.status === "request") return finish(s, f, "Request expired");
  if (s.day > f.day || s.clock >= 21) {
    const incident = f.guests.length > 0 && random() * 100 < f.risk;
    if (f.guests.length && !incident)
      s.successfulFestivals = (s.successfulFestivals || 0) + 1;
    const cleanup = incident ? (f.city ? 5000 : 1000) : 0;
    festivalCash(s, -cleanup);
    f.net -= cleanup;
    const guests = new Set(f.guests);
    for (const p of residents)
      if (guests.has(p.id))
        p.mood = Math.max(
          -20,
          Math.min(20, (p.mood || 0) + (incident ? -3 : 3)),
        );
    return finish(
      s,
      f,
      !guests.size
        ? "No visitors"
        : incident
          ? "Crowd trouble · cleanup ₹" + cleanup
          : "Celebration complete · mood +3",
    );
  }
  if (wet(s.weather) && f.status === "booked") {
    f.day++;
    return f.title + " postponed by rain";
  }
  if (s.clock >= 16 && f.status === "booked") {
    f.status = "live";
    return f.title + " has started";
  }
}
export function festivalPlan(s, p, home, open, roll) {
  const f = s.festival;
  if (f?.status !== "live" || (p.id !== f.organizer && roll >= f.turnout))
    return;
  const roads = open.filter((b) => f.sites.includes(b.id));
  const b = roads[Math.floor(((p.id * 0.754877666) % 1) * roads.length)];
  if (!b) return;
  const c = Math.cos(b.a),
    n = Math.sin(b.a);
  const dx = home.x - b.x,
    dz = home.z - b.z;
  if (
    !f.city &&
    Math.hypot(
      Math.max(0, Math.abs(dx * c - dz * n) - b.len / 2),
      dx * n + dz * c,
    ) > 24
  )
    return;
  const x = (((p.id * 0.61803399) % 1) - 0.5) * Math.min(18, b.len - 1),
    z = (p.id % 2 ? 1 : -1) * (b.wide ? 2.48 : 1.45);
  return {
    b,
    action: "Festival",
    why: f.title,
    point: { x: b.x + x * c + z * n, z: b.z - x * n + z * c },
  };
}

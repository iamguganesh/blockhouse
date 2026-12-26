import { closeMonth } from "./progress.js";
import { ITEMS, box2 } from "./config.js";
import { settle } from "./life.js";
const KEY = "blockhouse-v4";
export function normalize(s) {
  Object.assign(s, {
    v: 4,
    serial: s.serial || 0,
    clock: s.clock ?? 8,
    weather: s.weather || "Clear",
    graphics: s.graphics || "high",
    radius: s.radius ?? (s.v < 4 ? 70 : 22),
  });
  for (const o of s.objects) {
    o.id = String(o.id ?? make(o.type, 0, 0).id);
    o.a ??= 0;
    if (o.type === "flat") {
      o.style ??= 0;
      o.units ??= Array.from({ length: o.floors || 1 }, () => ({
        ...unit(),
        rent: o.rent ?? 900,
        occupied: !!o.occupied,
      }));
      o.units = o.units.map((u) => ({ ...unit(), ...u }));
      o.floors = Math.ceil(o.units.length / (o.roomsPerFloor || 1));
    }
  }
  settle(s);
  return s;
}
const unit = () => ({ rent: 900, quality: 1, cond: 100, occupied: false });
export const make = (type, x, z, a = 0, len) => ({
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  type,
  x,
  z,
  a,
  ...(len && { len }),
  ...(type === "flat" && {
    floors: 1,
    style: Math.floor(Math.random() * 3),
    units: [unit()],
  }),
});
export function apartments(o, rent = 900) {
  o.roomsPerFloor = 5;
  o.floors = 2;
  o.units = Array.from({ length: 10 }, () => ({ ...unit(), rent }));
  return o;
}
export function addFloor(o, rent = 900) {
  if (o.floors >= 12) return false;
  o.floors++;
  for (let i = 0; i < (o.roomsPerFloor || 1); i++)
    o.units.push({ ...unit(), rent });
  return true;
}
export function occupancy(o) {
  const leased = o.units.filter((u) => u.occupied);
  return {
    filled: leased.length,
    total: o.units.length,
    income: leased.reduce((a, u) => a + u.rent, 0),
  };
}

export function setRent(u, rent) {
  u.rent = Math.max(100, Math.min(5000, Math.round(rent / 50) * 50));
  delete u.unlisted;
  if (!u.occupied) delete u.expected;
}
export function fresh() {
  return normalize({
    v: 4,
    money: 48000,
    day: 1,
    clock: 14,
    radius: 46,
    community: true,
    objects: [{ ...make("road", 33, 2.5, 0, 84), fixed: true, gate: true }],
  });
}
export function load() {
  for (const key of [
    KEY,
    "blockhouse-v3",
    "blockhouse-v2",
    "blockhouse-v1",
    "blockhouse",
  ])
    try {
      const s = JSON.parse(localStorage.getItem(key));
      if (
        Array.isArray(s?.objects) &&
        Number.isFinite(s.money) &&
        Number.isFinite(s.day) &&
        s.objects.every(
          (o) => ITEMS[o.type] && Number.isFinite(o.x) && Number.isFinite(o.z),
        )
      )
        return normalize(s);
    } catch {}
  return null;
}
export function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
export function gap(a, b) {
  const { w, d } = box2(b),
    c = Math.cos(b.a),
    n = Math.sin(b.a),
    x = a.x - b.x,
    z = a.z - b.z;
  return Math.max(
    0,
    Math.hypot(
      Math.max(0, Math.abs(x * c - z * n) - w / 2),
      Math.max(0, Math.abs(x * n + z * c) - d / 2),
    ) - 2.5,
  );
}

const ends = (o) =>
  [-0.5, 0.5].map((k) => [
    o.x + Math.cos(o.a) * o.len * k,
    o.z - Math.sin(o.a) * o.len * k,
  ]);
const touch = (a, b) =>
  ends(a).some(([x, z]) => {
    const [[p, q], [r, t]] = ends(b),
      k = Math.max(
        0,
        Math.min(1, ((x - p) * (r - p) + (z - q) * (t - q)) / b.len ** 2),
      );
    return Math.hypot(x - p - k * (r - p), z - q - k * (t - q)) < 1.8;
  });
export function linked(s) {
  const roads = s.objects.filter((o) => o.type === "road" && o.cond !== 0),
    live = new Set(roads.filter((o) => o.fixed));
  for (const a of live)
    for (const b of roads)
      if (!live.has(b) && (touch(a, b) || touch(b, a))) live.add(b);
  return live;
}
export function demand(s, flat, u) {
  const live = linked(s),
    near = (t, r) =>
      s.objects.some(
        (o) =>
          o.type === t &&
          o.cond !== 0 &&
          (t !== "road" || live.has(o)) &&
          gap(flat, o) <= r,
      ),
    why = [];
  let score = 35 + u.quality * 12;
  for (const [t, r, pts, msg] of [
    ["road", 3, 15, "No road link to town"],
    ["parking", 6, 10, "No parking nearby"],
    ["park", 8, 12, "No park nearby"],
    ["store", 9, 8, "No store nearby"],
    ["security", 12, 16, "Safety"],
    ["lamp", 5, 5, "Dark at night"],
  ])
    if (near(t, r) && !(t === "parking" && u.occupied && !u.parking)) {
      score +=
        pts +
        2 *
          Math.max(
            0,
            ...s.objects
              .filter((o) => o.type === t && o.cond && gap(flat, o) <= r)
              .map((o) => o.level - 1),
          );
    } else why.push(msg);
  const mood = Math.min(...(u.family || [{ mood: 0 }]).map((p) => p.mood));
  score += mood;
  if (mood < -10) why.push("Neighbour disputes");
  if (near("store", 0.8)) {
    score -= 10;
    why.push("Store noise next door");
  }
  const fair = Math.round(450 + u.quality * 200 + score * 5);
  const ratio = u.rent / fair;
  const chance = Math.min(
    0.92,
    Math.max(
      0.0005,
      (1 + Math.min(10, s.favours || 0) * 0.02) *
        (score / 100) *
        0.33 *
        Math.exp(4 * (1 - ratio)),
    ),
  );
  if (u.rent > fair) {
    score -= (u.rent - fair) / 8;
    why.push("Rent is too high");
  }
  if (u.cond < 60) {
    score -= (60 - u.cond) / 2;
    why.push("Needs repair");
  }
  return {
    score: Math.round(Math.max(0, Math.min(100, score))),
    why,
    fair,
    chance,
  };
}
// One application round every two in-game hours. Each offer reserves one room.
export function applications(s, random = Math.random) {
  const stamp = s.day * 24 + Math.floor(s.clock);
  if (!s.community || stamp % 2 || s.round === stamp) return;
  s.round = stamp;
  for (const f of s.objects.filter((o) => o.units)) {
    for (const u of f.units) {
      if (
        !u.unlisted &&
        !u.occupied &&
        !u.expected &&
        random() < demand(s, f, u).chance
      )
        u.expected = true;
    }
  }
}
export function accrue(s) {
  for (const f of s.objects)
    for (const u of f.units || [])
      if (u.occupied) s.rentEarned = (s.rentEarned || 0) + u.rent / 720;
}
export function tick(s) {
  s.notice = "";
  s.day++;
  s.weather = ["Clear", "Cloudy", "Rain", "Clear"][s.day % 4];
  for (const o of s.objects)
    if (!o.fixed && !o.units) o.cond = Math.max(0, o.cond - 0.6 / o.level);

  const flats = s.objects.filter((o) => o.type === "flat");
  for (const f of flats)
    for (const u of f.units) {
      u.cond = Math.max(0, u.cond - 0.2);
      const d = demand(s, f, u).score;
      if (
        !s.community &&
        !u.occupied &&
        Math.random() < demand(s, f, u).chance
      ) {
        u.occupied = true;
      } else if (
        u.occupied &&
        (d < 40 || u.family?.some((p) => p.mood <= -35)) &&
        Math.random() < 0.12
      ) {
        s.notice =
          u.family[0].name +
          " moved out " +
          (u.family.some((p) => p.mood <= -35)
            ? "after neighbourhood disputes"
            : "due to low satisfaction");
        u.occupied = false;
      }
    }
  settle(s);
  if ((s.day - 1) % 30) return s.notice;
  const net = closeMonth(s);
  return (
    "Month closed · " +
    (net >= 0 ? "+" : "−") +
    "₹" +
    Math.abs(net) +
    " · Tap your balance for details"
  );
}

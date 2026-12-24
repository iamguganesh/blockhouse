import { box2, LAKES, WOODS, edge } from "./config.js";
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function local(o, x, z) {
  const c = Math.cos(o.a),
    s = Math.sin(o.a);
  return { x: o.x + x * c + z * s, z: o.z - x * s + z * c };
}
export function contains(o, p, pad = 0) {
  const { w, d } = box2(o),
    x = p.x - o.x,
    z = p.z - o.z,
    c = Math.cos(o.a),
    s = Math.sin(o.a);
  return (
    Math.abs(x * c - z * s) < w / 2 + pad &&
    Math.abs(x * s + z * c) < d / 2 + pad
  );
}
export function facility(o) {
  const level = o.level || 1;
  const capacity =
    {
      store: level,
      park: 4 + level * 2,
      parking: 3 + level,
      bench: level + 1,
      flat: o.floors * 2,
    }[o.type] || 0;
  const entrance = local(
    o,
    o.type === "flat" ? -0.8 : o.type === "store" ? 1.4 : 0,
    box2(o).d / 2 + 0.45,
  );
  const points = Array.from({ length: capacity }, (_, i) =>
    local(
      o,
      o.type === "parking"
        ? ((i - (capacity - 1) / 2) * 4.6) / capacity
        : o.type === "park"
          ? (i % 2 ? 1 : -1) * (i < 2 ? 1.2 : 0.55)
          : (i - (capacity - 1) / 2) * 0.42,
      o.type === "park"
        ? (i % 2 ? -1 : 1) * (1 + Math.floor(i / 2) * 0.5)
        : o.type === "store"
          ? 1.5
          : 0,
    ),
  );
  return {
    capacity,
    entrance,
    points,
    condition: o.units
      ? Math.min(...o.units.map((u) => u.cond))
      : (o.cond ?? 100),
  };
}
export const blocked = (objects) =>
  objects.some(
    (o) =>
      facility(o).capacity &&
      objects.some(
        (b) => b !== o && !b.len && contains(b, facility(o).entrance, 0.12),
      ),
  );
export const homes = (s) =>
  s.objects.flatMap((o) => (o.units || []).map((u, i) => ({ o, u, i })));
export const people = (s) => homes(s).flatMap(({ u }) => u.family || []);
export function settle(s) {
  for (const o of s.objects) {
    o.level ??= 1;
    o.cond ??= 100;
    if (o.type === "parking") o.cars = [];
  }
  for (const { o, u } of homes(s)) {
    if (!u.occupied) {
      delete u.family;
      continue;
    }
    if (!u.family) {
      const id = ++s.serial,
        surname = ["Rao", "Das", "Ali", "Roy", "Sen", "Iyer"][id % 6];
      u.family = Array.from({ length: 1 + (id % 2) }, (_, i) => ({
        id: id * 2 + i,
        name:
          [
            "Anu",
            "Dev",
            "Nila",
            "Asha",
            "Ravi",
            "Maya",
            "Arun",
            "Tara",
            "Kiran",
          ][(id * 2 + i) % 9] +
          " " +
          surname,
        trait: ["Social", "Quiet", "Active"][(id + i) % 3],
        ...facility(o).entrance,
        relations: {},
        mood: 0,
        activity: "Home",
      }));
    }
    const lot = s.objects
      .filter(
        (b) =>
          b.type === "parking" &&
          b.cond > 0 &&
          distance(b, o) < 12 &&
          b.cars.length < facility(b).capacity,
      )
      .sort((a, b) => distance(a, o) - distance(b, o))[0];
    u.parking = lot?.id;
    lot?.cars.push(u.family[0].id);
  }
}
// A* with integer half-metre coordinates and a binary min heap.
export function route(objects, start, end, pad = 0.12) {
  const lanes = objects.filter(
    (o) =>
      o.cond !== 0 && (o.type === "road" || (pad < 0.5 && o.type === "path")),
  );
  const barriers = objects.filter((o) => !o.len);
  const regions = [...LAKES, ...WOODS];
  const ok = (p) =>
    Math.hypot(p.x, p.z) < edge(Math.atan2(p.z, p.x)) &&
    !regions.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r) &&
    !barriers.some((o) => contains(o, p, pad));
  if (!ok(end)) return null;

  const heap = [],
    best = new Map();
  function push(p) {
    let i = heap.length;
    while (i) {
      const parent = (i - 1) >> 1;
      if (heap[parent].f <= p.f) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = p;
  }
  function pop() {
    const top = heap[0],
      last = heap.pop();
    if (heap.length) {
      let i = 0;
      while (2 * i + 1 < heap.length) {
        let j = 2 * i + 1;
        if (heap[j + 1]?.f < heap[j].f) j++;
        if (heap[j].f >= last.f) break;
        heap[i] = heap[j];
        i = j;
      }
      heap[i] = last;
    }
    return top;
  }
  push({ x: start.x, z: start.z, g: 0, f: 0, key: 0 });
  best.set(0, 0);
  const offsets = [
    [0.5, 0],
    [-0.5, 0],
    [0, 0.5],
    [0, -0.5],
  ];
  while (heap.length) {
    const p = pop();
    if (best.get(p.key) !== p.g) continue;
    if (distance(p, end) < 0.55) {
      const path = [end];
      for (let q = p; q.prev; q = q.prev) path.push({ x: q.x, z: q.z });
      return path;
    }
    for (const [dx, dz] of offsets) {
      const key = p.key + dx * 1024 + dz * 2;
      if (best.get(key) <= p.g + 0.5) continue;
      const onLane = lanes.some((o) =>
        contains(o, { x: p.x + dx, z: p.z + dz }, pad > 0.5 ? -0.7 : 0),
      );
      const g = p.g + (onLane ? 0.5 : pad > 0.5 ? 1.8 : 0.68);
      if (best.get(key) <= g) continue;
      const q = { x: p.x + dx, z: p.z + dz, key, g, prev: p };
      if (!ok(q)) continue;
      best.set(key, g);
      q.f = g + Math.abs(end.x - q.x) + Math.abs(end.z - q.z);
      push(q);
    }
  }
  return null;
}
export const event = (s) =>
  s.weather === "Rain"
    ? ""
    : s.day % 7 === 0
      ? "Festival"
      : s.day % 3 === 0
        ? "Party"
        : "";
export function routines(s) {
  const hour = Math.floor(s.clock),
    residents = people(s);
  const trips = new Map();
  const open = s.objects.filter((o) => o.cond > 0);
  for (const { o, u } of homes(s))
    for (const p of u.family || []) {
      const shopping =
          hour >= 9 && hour < 13 && (p.shopped !== s.day || p.service === hour),
        outing = hour >= 15 && hour < 20;
      let types =
        s.weather === "Rain"
          ? []
          : shopping
            ? ["store"]
            : outing && event(s)
              ? ["park"]
              : outing || (hour >= 6 && hour < 9 && p.trait === "Active")
                ? p.trait === "Quiet"
                  ? ["bench", "park"]
                  : ["park", "bench"]
                : [];
      const dest =
        types
          .map(
            (t) =>
              open
                .filter((b) => b.type === t)
                .sort((a, b) => distance(a, p) - distance(b, p))[0],
          )
          .find(Boolean) || o;
      if (p.dest === dest.id) continue;
      const previous = s.objects.find((b) => b.id === p.dest);
      if (previous && contains(previous, p))
        Object.assign(p, facility(previous).entrance);
      const key = [p.x, p.z, dest.id].join("/");
      if (!trips.has(key))
        trips.set(key, route(s.objects, p, facility(dest).entrance));
      const path = trips.get(key)?.slice() ?? null;
      delete p.partner;
      delete p.seat;
      Object.assign(p, {
        dest: dest.id,
        path,
        activity: path ? "Walking" : "Blocked",
        start: s.day * 24 + hour,
      });
    }
  const groups = new Map();
  for (const p of residents) {
    if (p.path?.length || !p.path) continue;
    const b = open.find((b) => b.id === p.dest);
    if (!b) continue;
    const group = groups.get(b) || [];
    groups.set(b, group);
    group.push(p);
  }
  for (const [b, group] of groups) {
    const { capacity, points } = facility(b);
    group.sort(
      (a, c) =>
        (c.shopped === s.day && c.service === hour) -
          (a.shopped === s.day && a.service === hour) || a.start - c.start,
    );
    group.forEach((p, i) => {
      const extra = i >= capacity;
      p.activity = extra
        ? "Queuing"
        : {
            flat: s.weather === "Rain" ? "Sheltering" : "Home",
            bench: "Sitting",
            store: "Shopping",
            park: event(s) || "Walking in park",
          }[b.type];
      const pos = extra
        ? local(b, 1.4, box2(b).d / 2 + 0.5 + (i - capacity) * 0.55)
        : points[i];
      delete p.partner;
      p.seat = b.type === "bench" && !extra;
      if (b.type !== "flat") Object.assign(p, pos);
      if (p.activity === "Shopping") {
        p.start = s.day * 24 + hour + 1;
        if (p.shopped !== s.day) b.sales = (b.sales || 0) + 8;
        p.shopped = s.day;
        p.service = hour;
      }
    });
    if (b.type === "flat" || group.length < 2) continue;
    const visitors = group.slice(0, capacity);
    const stamp = s.day * 24 + hour;
    const offset = stamp % visitors.length;
    visitors.push(...visitors.splice(0, offset));
    for (let i = 0; i + 1 < visitors.length; i += 2) {
      const a = visitors[i],
        c = visitors[i + 1];
      const bond = a.relations[c.id] || 0;
      const action =
        b.type === "park" && event(s)
          ? event(s)
          : [
              "Talking",
              "Sharing food",
              bond > 25 ? "Sharing food" : "Arguing",
              bond < -15 ? "Arguing" : "Talking",
            ][(hour + s.day + Math.min(a.id, c.id)) % 4];
      for (const [p, q] of [
        [a, c],
        [c, a],
      ]) {
        p.partner = q.id;
        const repeat = p.lastSocial === stamp;
        p.lastSocial = stamp;
        const delta =
          action === "Arguing"
            ? p.trait === "Quiet"
              ? -9
              : -5
            : p.trait === "Social"
              ? 4
              : 2;
        if (!repeat) {
          p.relations[q.id] = Math.max(
            -100,
            Math.min(100, (p.relations[q.id] || 0) + delta),
          );
          p.mood = Math.max(-50, Math.min(20, p.mood + delta));
        }
        if (b.type !== "store" && !(b.type === "park" && event(s)))
          p.activity = action;
      }
      if (action === "Arguing" && b.type === "park") {
        for (const p of visitors.slice(i + 2)) {
          p.activity = "Watching";
          p.partner = a.id;
        }
        break;
      }
    }
  }
}
export function walk(p, step) {
  while (step > 0 && p.path?.length) {
    const next = p.path.at(-1),
      d = distance(next, p);
    p.angle = Math.atan2(next.x - p.x, next.z - p.z);
    if (d <= step) {
      Object.assign(p, p.path.pop());
      step -= d;
    } else {
      p.x += ((next.x - p.x) * step) / d;
      p.z += ((next.z - p.z) * step) / d;
      break;
    }
  }
}

import { receipt } from "./commerce.js";
import { laneGap, obstructed } from "./spacing.js";
import { funding } from "./economy.js";
import { facility, route, people, contains } from "./life.js";
import { serviceMap, dist, atDistance, elevation } from "./roads.js";
import { owns } from "./land.js";
import { stopGap } from "./junctions.js";
import { speedFactor } from "./streets.js";
import { remember } from "./stories.js";
export const modes = {
  busstop: "Bus",
  busstand: "Bus",
  metro: "Subway",
  rail: "Rail",
};
export const colours = { Bus: 0xffb324, Subway: 0x21d3ba, Rail: 0x548dff };
export const fare = { Bus: 3, Subway: 6, Rail: 8 };
export function planLine(s, ids, map) {
  const stops = ids.map((id) => s.objects.find((o) => o.id === id));
  const mode = modes[stops[0]?.type];
  if (new Set(ids).size !== ids.length)
    return { error: "Choose distinct stops" };
  if (
    !mode ||
    stops.length < 2 ||
    stops.some((o) => !o?.cond || modes[o.type] !== mode)
  )
    return { error: "Choose two working stations of the same kind" };
  if (mode === "Bus") map ??= serviceMap(s.objects);
  let length = 0;
  const legs = [];
  const order = stops
    .map((_, i) => i)
    .concat(stops.slice(1, -1).map((_, i) => stops.length - 2 - i));
  for (const [i, from] of order.entries()) {
    const to = order[(i + 1) % order.length];
    const a = stops[from],
      b = stops[to];
    const path = map && mode === "Bus" ? map(a, b) : [a, b];
    if (!path || path.length < 2)
      return { error: "Connect both stops by road" };
    const len = path.slice(1).reduce((n, p, k) => n + dist(path[k], p), 0);
    if (len < 4) return { error: "Leave 4 m between stops" };
    if (mode !== "Bus") {
      for (let d = 0; d < len; d += 0.5) {
        const p = atDistance(path, d);
        if (!owns(s, p.x, p.z))
          return { error: "Buy land along the route first" };
        if (
          mode === "Rail" &&
          s.objects.some(
            (o) =>
              o !== a &&
              o !== b &&
              !o.len &&
              ![
                "lamp",
                "tree",
                "bench",
                "fence",
                "park",
                "parking",
                "busstop",
              ].includes(o.type) &&
              contains(o, p, 1),
          )
        )
          return { error: "Railway blocked · Add a station to bend the track" };
      }
    }
    if (from < to) length += len;
    legs.push({ path, from, to, len });
  }
  // Join opposite lanes at terminals with a semicircle, so the bus
  // faces the outbound lane when it reaches its layover.
  if (mode === "Bus")
    for (const [i, leg] of legs.entries()) {
      const next = legs[(i + 1) % legs.length];
      const a = leg.path.at(-1),
        b = next.path[0];
      const gap = dist(a, b);
      if (gap < 0.05) continue;
      if (next.to === leg.from) {
        const x = (a.x - b.x) / 2,
          z = (a.z - b.z) / 2;
        for (let k = 1; k <= 10; k++) {
          const theta = (Math.PI * k) / 10;
          leg.path.push({
            x: b.x + x + x * Math.cos(theta) + z * Math.sin(theta),
            z: b.z + z + z * Math.cos(theta) - x * Math.sin(theta),
          });
        }
      } else leg.path.push(b);
      leg.len = leg.path
        .slice(1)
        .reduce((n, p, k) => n + dist(leg.path[k], p), 0);
    }
  const capacity =
    mode === "Bus"
      ? stops.some((o) => o.type === "busstand")
        ? 24
        : 12
      : mode === "Rail"
        ? 72
        : 48;
  return {
    mode,
    capacity: Math.floor(
      capacity *
        funding(s, "transit") *
        Math.min(...stops.map((b) => b.level || 1)),
    ),
    length,
    legs,
    stops,
    cost: Math.ceil(
      { Bus: 700, Subway: 3200, Rail: 2200 }[mode] +
        length * { Bus: 0, Subway: 95, Rail: 65 }[mode],
    ),
  };
}
export function routes(s) {
  const map = s.lines?.some((l) => l.mode === "Bus")
    ? serviceMap(s.objects)
    : null;
  return (s.lines || []).map((line) => {
    const plan = planLine(s, line.ids, map);
    const leg = plan.legs?.[line.index];
    if (!leg) return { line, error: plan.error || "Rebuild line" };
    line.pos = Math.min(line.pos, leg.len);
    return { ...plan, line, ...atDistance(leg.path, line.pos), velocity: 0 };
  });
}
export function newLine(s, ids) {
  const plan = planLine(s, ids);
  if (plan.error || s.money < plan.cost) return false;
  s.money -= plan.cost;
  if (s.economy) s.economy.capital += plan.cost;
  s.lineId = (s.lineId || 0) + 1;
  (s.lines ??= []).push({
    id: s.lineId,
    ids: [...ids],
    mode: plan.mode,
    capital: plan.cost,
    index: 0,
    pos: 0,
    dwell: 2,
    trips: 0,
    income: 0,
  });
  return true;
}
export function connectRiders(s, lines, residents = people(s)) {
  for (const p of residents) {
    if (p.ride) {
      if (
        lines.some((r) => !r.error && r.line.id === p.ride.id) &&
        s.objects.some((o) => o.id === p.dest)
      )
        continue;
      p.path = route(s.objects, p, p.ride.end);
      p.activity = p.path ? "Walking" : "Blocked";
      delete p.ride;
    }
    if (
      p.shopCar ||
      p.movingIn ||
      p.meeting ||
      p.rideStart === p.start ||
      !p.path?.length ||
      dist(p, p.path[0]) < 8
    )
      continue;
    const end = p.path[0];
    let best = dist(p, end) - 3,
      choice;
    for (const r of lines) {
      if (r.error) continue;
      const doors = r.stops.map((o) => facility(o).entrance);
      for (const [i, a] of doors.entries())
        for (const [j, b] of doors.entries()) {
          if (i === j || dist(p, a) > 13 || dist(end, b) > 13) continue;
          const cost = dist(p, a) + dist(end, b) + dist(a, b) * 0.15;
          if (cost < best) {
            choice = { i, j, a, b, r };
            best = cost;
          }
        }
    }
    if (!choice) continue;
    const { i, j, a, b, r } = choice;
    const walk = route(s.objects, p, a);
    if (!walk || !route(s.objects, b, end)) continue;
    p.rideStart = p.start;
    p.ride = { id: r.line.id, i, j, end, mode: r.mode };
    p.path = walk;
    p.activity = "Walking to " + r.mode.toLowerCase();
  }
}
export function runLines(s, lines, residents, net, dt, others = []) {
  let arrived = false;
  for (const r of lines) {
    if (r.error) continue;
    const l = r.line,
      leg = r.legs[l.index];
    const group = residents.filter((p) => p.ride?.id === l.id);
    let aboard = group.filter((p) => p.ride.on).length;
    for (const p of group) {
      const t = p.ride;
      if (dt > 0 && t.on && l.dwell > 0 && t.j === leg.from) {
        const door = facility(r.stops[t.j]).entrance;
        Object.assign(p, door);
        p.path = route(s.objects, door, t.end);
        p.activity = p.path ? "Walking" : "Blocked";
        delete p.ride;
        aboard--;
        arrived = true;
        l.trips++;
        if (s.economy?.fares !== false) {
          l.income += fare[r.mode];
          s.money += fare[r.mode];
          receipt(s, "fares", fare[r.mode]);
          if (s.economy) s.economy.month.fares += fare[r.mode];
        }
        if (!p.rides)
          remember(p, s.day, "First ride on " + r.mode + " " + l.id);
        p.lastRideDay = s.day;
        p.rides = (p.rides || 0) + 1;
      } else if (!t.on && !p.path?.length) {
        p.activity = "Waiting for " + r.mode + " " + l.id;
        if (
          dt > 0 &&
          l.dwell > 0 &&
          leg.from === t.i &&
          Math.sign(leg.to - leg.from) === Math.sign(t.j - t.i) &&
          aboard < r.capacity
        ) {
          t.on = true;
          aboard++;
          p.activity = "Riding " + r.mode + " " + l.id;
        }
      }
    }
    r.aboard = aboard;
    const prior = r.velocity;
    r.velocity = 0;
    if (l.dwell > 0) l.dwell = Math.max(0, l.dwell - dt);
    else {
      let step =
        dt *
        (r.mode === "Bus"
          ? 5 * speedFactor(net, r)
          : r.mode === "Rail"
            ? 9
            : 11);
      step = Math.min(
        step,
        dt * (prior + dt * 4.5),
        dt * Math.sqrt(10 * (leg.len - l.pos)) + 0.002 * Number(dt > 0),
      );
      if (r.mode === "Bus") {
        const dx = Math.sin(r.angle),
          dz = Math.cos(r.angle);
        if (net) step = Math.min(step, stopGap(net, r, dx, dz));
        step = Math.min(step, laneGap(r, others));
        for (let at = 0; at < step; at += 0.25) {
          if (
            obstructed(
              r,
              atDistance(leg.path, l.pos + Math.min(step, at + 0.25)),
              others,
            )
          ) {
            step = at;
            break;
          }
        }
      }
      l.pos += step;
      r.velocity = dt ? step / dt : 0;
      Object.assign(r, atDistance(leg.path, l.pos));
      if (l.pos >= leg.len) {
        l.index = (l.index + 1) % r.legs.length;
        l.pos = 0;
        l.dwell = 1.65;
      }
    }
    if (r.mode === "Bus") r.lift = elevation(s.objects, r, r.angle);
    for (const p of group)
      if (p.ride?.on) {
        p.x = r.x;
        p.z = r.z;
      }
  }
  return arrived;
}

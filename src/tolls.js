import { receipt } from "./commerce.js";
export const tollCost = 1200;
export const rates = [0, 2, 5, 10];

// Distance along a vehicle's actual curved path at the first gantry crossing.
// A perpendicular street or an elevated ramp must never trigger a charge.
export function crossingAt(points, road, offset) {
  const c = Math.cos(road.a),
    s = Math.sin(road.a);
  const along = (p) => (p.x - road.x) * c - (p.z - road.z) * s - offset;
  let travel = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      u = along(a),
      v = along(b);
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len > 0 && u * v <= 0 && Math.abs(u - v) > 0.75 * len) {
      const t = u / (u - v),
        x = a.x + t * (b.x - a.x),
        z = a.z + t * (b.z - a.z);
      if (
        Math.abs((x - road.x) * s + (z - road.z) * c) <
          (road.wide ? 2.4 : 1.25) &&
        !(a.lift || b.lift)
      )
        return travel + len * t;
    }
    travel += len;
  }
}
export function tollSite(net, q) {
  if (!q || q.road.fixed || q.road.highway || q.road.controlled || q.road.cond === 0)
    return "Choose a local street";
  if (q.road.toll) return "This street already has a toll";
  if (Math.abs(q.along) > q.road.len / 2 - 1.5)
    return "Leave 1.5 m at each end";
  if (
    q.z < net.h.z + 6 ||
    net.lights.some((j) => Math.hypot(q.x - j.x, q.z - j.z) < 3)
  )
    return "Move away from ramps and lights";
  if (
    !net.entries.some((e) =>
      e.routes.some((r) => crossingAt(r.points, q.road, q.along) != null),
    )
  )
    return "Choose a street used by highway visitors";
  return "";
}
export function mapTolls(entries, objects) {
  const roads = objects.filter((o) => o.toll && o.cond !== 0);
  for (const entry of entries)
    for (const r of entry.routes) {
      r.gates = [];
      for (const road of roads) {
        const at = crossingAt(r.points, road, road.toll.offset);
        if (at != null) r.gates.push({ at, road });
      }
      r.gates.sort((a, b) => a.at - b.at);
    }
}
export function firstGate(route) {
  return route.gates?.find((g) => g.road.toll?.rate > 0 && g.road.cond !== 0);
}
// Transient, lane-specific payment cues never enter the saved city.
const payments=new WeakMap();
export const paymentAt=(gate,side)=>payments.get(gate)?.[side] || 0;

export function collectToll(state, car, before) {
  if (car.paid || !car.route?.gates?.length) return;
  for (const { at, road } of car.route.gates) {
    const gate = road.toll;
    if (!gate?.rate || road.cond === 0 || before >= at || car.s < at) continue;
    const rate = gate.rate;
    car.paid = true;
    gate.count = (gate.count || 0) + 1;
    const side=(car.x-road.x)*Math.sin(road.a)+(car.z-road.z)*Math.cos(road.a)<0?-1:1;
    if (!payments.has(gate)) payments.set(gate,{});
    payments.get(gate)[side]=gate.count;
    gate.earned = (gate.earned || 0) + rate;
    gate.month = (gate.month || 0) + rate;
    state.money += rate;
    receipt(state, "tolls", rate);
    state.tollIncome = (state.tollIncome || 0) + rate;
    break;
  }
}

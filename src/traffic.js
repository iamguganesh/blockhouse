import { reverseIfNeeded } from "./intersection.js";
import { laneGap, obstructed } from "./spacing.js";
import { wet } from "./climate.js";
import { speedFactor } from "./streets.js";
import { stopGap } from "./junctions.js";
import { carBays } from "./life.js";
import { dist, driveway, network, rampPose } from "./roads.js";
export { driveway };
// Separating axes for two oriented footprints, including a small safety margin.
export function overlaps(a, b) {
  if (Math.abs((a.lift || 0) - (b.lift || 0)) > 1.25) return false;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  if (Math.abs(dx) > 2.6 || Math.abs(dz) > 2.6) return false;
  const cos = Math.abs(Math.cos(a.angle - b.angle)),
    sin = Math.abs(Math.sin(a.angle - b.angle));
  for (const c of [a, b]) {
    const other = c === a ? b : a,
      s = Math.sin(c.angle),
      t = Math.cos(c.angle);
    if (
      Math.abs(dx * s + dz * t) >
        c.scale + other.scale * (cos + 0.55 * sin) + 0.04 ||
      Math.abs(dx * t - dz * s) >
        0.55 * c.scale + other.scale * (0.55 * cos + sin) + 0.04
    )
      return false;
  }
  return true;
}
function advance(c, dt, visible, bridges, signals) {
  if (reverseIfNeeded(c,dt,visible)) return;
  const arriving = c.status === "Arriving";
  const path = c.detour || (arriving ? c.road.arrival : c.road.departure);
  const goal = path[c.index],
    d = dist(c, goal);
  const reverse = !!goal.reverse;
  const parking = reverse || (arriving && dist(c, c.bay) < 3.8);
  const shift = reverse && !path[c.index + 1]?.reverse;
  let cap = parking
    ? 1.65
    : goal.slow && d < 1
      ? 3.8
      : 9 * speedFactor(signals, c);
  if (shift || c.index === path.length - 1)
    cap = Math.min(cap, Math.sqrt(7 * d));
  else if (goal.slow || path[c.index + 1].slow)
    cap = Math.min(cap, Math.sqrt(12 * d + 10));
  const angle =
    Math.atan2(goal.x - c.x, goal.z - c.z) + (reverse ? Math.PI : 0);
  const delta = Math.atan2(
    Math.sin(angle - c.angle),
    Math.cos(angle - c.angle),
  );
  const heading = c.angle + Math.max(-dt * 4, Math.min(dt * 4, delta));
  const forward = Math.sin(angle),
    across = Math.cos(angle);
  const stop = signals && !reverse ? stopGap(signals,c,forward,across) : Infinity;
  // Yield outside the junction until the vehicle already crossing has cleared it.
  for (const j of c.road.junctions) {
    const gap = dist(c, j);
    if (
      gap > 9 ||
      gap < 3.4 ||
      (j.x - c.x) * forward + (j.z - c.z) * across < 0
    )
      continue;
    if (signals?.lights?.some(q=>!q.ped && !q.highway && dist(j,q)<.5)) continue;
    if (
      visible.some(
        (other) =>
          other !== c && !other.queued && !other.done &&
          other.status !== "Parked" &&
          Math.abs((other.lift || 0) - (c.lift || 0)) < 1.1 && dist(other, j) < 3.4,
      )
    )
      cap = Math.min(cap, Math.sqrt(Math.max(0, 12 * (gap - 3.8))));
  }
  // Use the same bend and crossing priority as visitors and service vehicles.
  // A second forward-only stop rule can make both crossing drivers yield.
  let gap = Math.min(stop, laneGap(c, visible, reverse ? angle + Math.PI : angle));
  // Wait straight in the approach lane before turning across oncoming
  // traffic. Starting the turn first leaves the nose blocking both lanes.
  if (arriving && !c.onRamp && dist(c,c.bay) < 15) {
    const ahead = (c.bay.x-c.x)*forward + (c.bay.z-c.z)*across;
    if (ahead >= 1.45 && visible.some(o => o.external && !o.queued && !o.done &&
        Math.cos(angle-o.angle)<-0.85 && dist(o,c.bay)<12 &&
        (o.x-c.x)*forward + (o.z-c.z)*across > ahead-2))
      gap = Math.min(gap, ahead-1.45);
  }
  cap = Math.min(cap, Math.sqrt(gap * 12));
  const speed = Math.max(
    0,
    Math.min(c.velocity + dt * 3.6, Math.max(c.velocity - dt * 7, cap)),
  );
  c.braking = speed < c.velocity || speed < 0.15;
  const k = d ? Math.min(1, Math.min(gap, speed * dt) / d) : 1;
  const next = {
    x: c.x + (goal.x - c.x) * k,
    z: c.z + (goal.z - c.z) * k,
    angle: heading,
    scale: c.scale,
  };
  rampPose(next, path[c.index - 1], goal, d * (1 - k), bridges);
  if (
    obstructed(c, next, visible) ||
    visible.some((o) => o !== c && !o.external && o.status !== "Away" &&
      overlaps(next, o) && !(overlaps(c,o) && dist(next,o)>dist(c,o)))
  ) {
    c.velocity = 0;
    c.braking = true;
    return;
  }
  Object.assign(c, next);
  c.velocity = speed;
  if (k < 1) return;
  c.x = goal.x;
  c.z = goal.z;
  if (shift) {
    c.velocity = 0;
    c.pause = 0.35;
  }
  if (++c.index === path.length) {
    c.braking = false;
    delete c.detour;
    c.status = arriving ? "Parked" : "Away";
    c.velocity = 0;
  }
}
export function drive(state, seconds, signals) {
  if (seconds <= 0) return;
  const cars = Object.values(state.vehicles);
  const commute = state.clock >= 7 && state.clock < 14 && !wet(state.weather);
  const shuttleRiders=new Set();
  if (state.namedCommuters && state.clock>=7 && state.clock<19)
    for (const home of state.objects)
      for (const u of home.units||[])
        for (const p of u.family||[]) if (p.regionalJob) shuttleRiders.add(p.id);
  const active = (c) => c.status === "Leaving" || c.status === "Arriving";
  const visible = cars.filter((c) => active(c) || c.status === "Parked");
  const moving = visible.filter(active);
  for (const o of [
    ...(signals?.buses || []),
    ...(signals?.visitors || []),
    ...(state.trips || []),
  ])
    visible.push({ ...o, external: true });
  const bridges = signals?.bridges ?? state.objects.filter((o) => o.type === "bridge" || o.controlled);
  for (const c of cars) {
    const leaving=c.hours ? state.clock>=c.hours[0] && state.clock<c.hours[1] : commute;
    if ((leaving && shuttleRiders.has(c.id)) || !c.road || active(c) || c.status !== (leaving ? "Parked" : "Away"))
      continue;
    if (moving.some((o) => o.lot===c.lot && o.status !== (leaving ? "Leaving" : "Arriving")))
      continue;
    if (!leaving && visible.some((o) => !o.queued && !o.done && o.status!=="Parked" && dist(o, c.road.arrival[0]) < 5))
      continue;
    if (
      leaving &&
      moving.some(
        (o) => dist(o, c.bay) < 9 || (o.lot === c.lot && dist(o, o.bay) < 10),
      )
    )
      continue;
    // Wait in the bay while a visitor or truck is crossing the driveway.
    // Once reversing starts the car needs room to straighten in its lane.
    if (leaving && visible.some(o => o.external && !o.queued && !o.done &&
      dist(o,c.road.departure.find(p=>!p.reverse)) < 10)) continue;
    if (!leaving) {
      Object.assign(c, c.road.arrival[0]);
      visible.push(c);
      c.angle = Math.atan2(
        c.road.arrival[1].x - c.x,
        c.road.arrival[1].z - c.z,
      );
    }
    c.status = leaving ? "Leaving" : "Arriving";
    c.index = 1;
    c.velocity = 0;
    moving.push(c);
  }
  // Bound travel per collision check even at 3x speed on slow devices.
  const steps = Math.ceil(seconds * 30);
  for (let i = 0; i < steps; i++)
    for (const c of moving) {
      if (!active(c)) continue;
      if (c.pause > 0) c.pause -= seconds / steps;
      else advance(c, seconds / steps, visible, bridges, signals);
    }
}
function garageHours(lot){
  const seed=Math.abs(Math.sin(lot.x*13+lot.z*7)*167);
  const offset=(seed%1)*1.8;
  return [7+offset,16+offset*1.3];
}
export function assignCars(state) {
  let graph;
  const previous = state.vehicles || {};
  const layout = JSON.stringify(
    state.objects.map((o) => [o.id, o.x, o.z, o.a, o.len, o.cond > 0, o.level, o.wide, o.surface, o.controlled]),
  );
  const reuse = state.roadLayout === layout;
  state.roadLayout = layout;
  state.vehicles = {};
  for (const lot of state.objects.filter((o) => o.cars)) {
    const { capacity, points } = carBays(lot);
    lot.cars.forEach((id, i) => {
      const bay = points[i],
        old = previous[id];

      const key = ["lanes5", lot.id, bay.x, bay.z, lot.a, capacity].join("/");
      if(old && lot.type==="flat") old.hours=garageHours(lot);
      if (reuse && old?.key === key) {
        state.vehicles[id] = old;
        return;
      }
      const road = driveway(
        state.objects,
        lot,
        i,
        (graph ??= network(state.objects)),
      );
      const unchanged =
        old?.key === key && JSON.stringify(old.road) === JSON.stringify(road);
      state.vehicles[id] = unchanged
        ? old
        : {
            key,
            id,
            lot: lot.id,
            bay,
            road,
            ...(lot.type==="flat" ? {hours:garageHours(lot)} : {}),
            scale: lot.type === "flat" ? 0.78 : 3.65 / capacity,
            ...road?.arrival[0],
            velocity: 0,
            angle: -Math.PI / 2,
            status: road ? "Away" : "Blocked",
          };
    });
  }
}

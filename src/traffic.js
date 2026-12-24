import { facility, local, route, walk } from "./life.js";

// Routes are stacks, with the next waypoint at the end.
export function driveway(objects, lot, index) {
  const { capacity, points } = facility(lot);
  const offset = ((index - (capacity - 1) / 2) * 4.6) / capacity;
  const sides = [1, -1].map((side) => local(lot, offset, side * 2.9));
  sides.sort((a, b) => Math.abs(a.z - 2.5) - Math.abs(b.z - 2.5));
  for (const approach of sides) {
    const turn = { x: Math.max(-8, Math.min(48, approach.x)), z: 2.5 };
    const path = route(objects, turn, approach, 0.62);
    if (path) return [points[index], ...path, turn, { x: 72, z: 2.5 }];
  }
  return null;
}

export function assignCars(state) {
  const previous = state.vehicles || {};
  const layout = JSON.stringify(
    state.objects.map((o) => [o.id, o.x, o.z, o.a, o.len, o.cond > 0, o.level]),
  );
  const reuse = state.roadLayout === layout;
  state.roadLayout = layout;
  state.vehicles = {};
  for (const lot of state.objects.filter((o) => o.cars)) {
    const { capacity, points } = facility(lot);
    lot.cars.forEach((id, i) => {
      const bay = points[i],
        old = previous[id];

      const key = [lot.id, bay.x, bay.z, lot.a, capacity].join("/");
      if (reuse && old?.key === key) {
        state.vehicles[id] = old;
        return;
      }
      const road = driveway(state.objects, lot, i);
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
            scale: 3.65 / capacity,
            ...road?.at(-1),
            angle: -Math.PI / 2,
            status: road ? "Away" : "Blocked",
          };
    });
  }
}

export function drive(state, seconds) {
  const cars = Object.values(state.vehicles);
  const commute =
    state.clock >= 7 && state.clock < 14 && state.weather !== "Rain";
  const busy = new Set(cars.filter((c) => c.path?.length).map((c) => c.lot));
  for (const c of cars) {
    if (!c.road || !seconds) continue;
    if (!c.path?.length) {
      if (
        busy.has(c.lot) ||
        cars.some((other) => other.status === "Arriving" && other.x > 68)
      )
        continue;
      if (c.status === "Parked" && commute) {
        c.path = c.road.slice(1).reverse();
        c.status = "Leaving";
      } else if (c.status === "Away" && !commute) {
        c.path = c.road.slice(0, -1);
        c.status = "Arriving";
      } else continue;
      busy.add(c.lot);
    }
    const near = Math.hypot(c.x - c.bay.x, c.z - c.bay.z) < 3.2;
    walk(c, seconds * (near ? 1.9 : Math.abs(c.z - 2.5) < 0.2 ? 12 : 4));
    if (!c.path.length) c.status = c.status === "Leaving" ? "Away" : "Parked";
  }
}

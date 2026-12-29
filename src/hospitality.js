import { visitorPurchase } from "./commerce.js";

export const hospitality = o => o.type === "store" &&
  (o.special === "Hotel" || o.special === "Restaurant");

// Precompute the closest point on the local street, excluding highway ramps.
// Keep this out of the frame loop and refresh it when venues move.
export function mapVenues(entries, objects) {
  const venues = objects.filter(hospitality);
  for (const entry of entries) for (const route of entry.routes) {
    route.venues = [];
    for (const venue of venues) {
      let distance = 0, best = 8, at;
      for (let i=1; i<route.points.length; i++) {
        const a = route.points[i-1], b = route.points[i];
        const dx = b.x-a.x, dz = b.z-a.z, length = Math.hypot(dx,dz);
        if (!length) continue;
        const along = Math.max(0, Math.min(length,
          ((venue.x-a.x)*dx+(venue.z-a.z)*dz)/length));
        const position = distance+along;
        distance += length;
        if (position < route.entryLength || position > route.len-route.exitLength) continue;
        const gap = Math.hypot(a.x+dx*along/length-venue.x,a.z+dz*along/length-venue.z);
        if (gap < best) {
          at = position;
          best = gap;
        }
      }
      if (at != null) route.venues.push({venue,at});
    }
    route.venues.sort((a,b) => a.at-b.at);
  }
}

// An arriving visitor can buy one dinner and book one room per trip.
export function visitVenues(state, car, before) {
  if (state.clock < 15 || !car.route.venues?.length) return;
  for (const {venue,at} of car.route.venues) {
    if (at > car.s) break;
    if (before >= at) continue;
    const flag = venue.special === "Hotel" ? "booked" : "dined";
    if (!car[flag] && visitorPurchase(state,venue)) car[flag] = true;
  }
}

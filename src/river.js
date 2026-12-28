import { receipt } from "./commerce.js";
// The channel is continuous all the way through the regional map.
export const riverZ = (x) =>
  45 + 3.1 * Math.sin(x * 0.059) + 1.3 * Math.sin(x * 0.14);
export const halfWidth = 6;
export const bankDistance = (x, z) => Math.abs(z - riverZ(x)) - halfWidth;
export const quay = { x: -10, z: riverZ(-10) - halfWidth };
export const ports = ["Cedar Bay", "Eastport"];
export const pierFee = 1800;
export const ferryUnlock = 1500;
export function roadToPier(roads) {
  for (const r of roads) {
    if (r.type !== "road" || r.highway || r.cond === 0) continue;
    const c = Math.cos(r.a),
      s = Math.sin(r.a),
      dx = quay.x - r.x,
      dz = quay.z - 2 - r.z;
    const t = Math.max(-r.len / 2, Math.min(r.len / 2, dx * c - dz * s));
    if (Math.hypot(dx - t * c, dz + t * s) < 4) return true;
  }
  return false;
}
export function openPier(state, connected) {
  if (
    state.pier ||
    !(state.peak >= ferryUnlock) ||
    !connected ||
    state.money < pierFee
  )
    return false;
  state.money -= pierFee;
  if (state.economy) state.economy.capital += pierFee;
  state.pier = { passengers: 0, earned: 0 };
  return true;
}
export function ferryTrip(s, population, connected) {
  const hour = Math.floor(s.clock),
    pier = s.pier;
  if (
    !pier ||
    !connected ||
    !population ||
    s.weather === "Fog" ||
    ![6, 10, 14, 18].includes(hour)
  )
    return 0;
  const stamp = s.day * 24 + hour;
  if (pier.stamp >= stamp) return 0;
  const city = ((hour - 6) / 4) % 2;
  const riders = Math.max(
    1,
    Math.min(
      42,
      Math.ceil(
        population *
          (hour === 6 || hour === 18 ? 0.32 : 0.2) *
          (s.weather === "Clear" ? 1 : 0.7),
      ),
    ),
  );
  const money = s.economy?.fares === false ? 0 : riders * 4;
  pier.stamp = stamp;
  pier.city = city;
  pier.last = riders;
  pier.passengers += riders;
  pier.earned += money;
  s.money += money;
  receipt(s, "ferries", money);
  s.ferryIncome = (s.ferryIncome || 0) + money;
  return money;
}

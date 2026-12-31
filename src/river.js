import { receipt } from "./commerce.js";
// The channel is continuous all the way through the regional map.
export const riverZ = (x) =>
  45 + 3.1 * Math.sin(x * 0.059) + 1.3 * Math.sin(x * 0.14);
export const halfWidth = 6;
export const bankDistance = (x, z) => Math.abs(z - riverZ(x)) - halfWidth;
export const quay = { x: -10, z: riverZ(-10) - halfWidth };
export const ports = ["Cedar Bay", "Eastport"];
export const pierFee = 1800;
export const ferryUnlock = 300;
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

// A straight asphalt street with room on both banks for the next junction.
// Match nearby unfinished streets so their centre lines actually meet.
export function crossingPoints(objects,x) {
  let anchor=Math.max(-196,Math.min(196,Math.round(x*2)/2));
  const ends=[];
  for(const o of objects) {
    if(o.type!=="road" || o.highway || o.tunnel || o.cond===0) continue;
    for(const sign of [-1,1]) {
      const u=o.x+sign*o.len/2*Math.cos(o.a), z=o.z-sign*o.len/2*Math.sin(o.a);
      const dry=bankDistance(u,z);
      if(dry>=1.8 && dry<=6 && Math.abs(u-anchor)<1.4)
        ends.push({x:u,z,side:Math.sign(z-riverZ(u))});
    }
  }
  ends.sort((a,b)=>Math.abs(a.x-anchor)-Math.abs(b.x-anchor));
  if(ends.length) anchor=ends[0].x;
  return [-1,1].map(side=>{
    const end=ends.find(p=>p.side===side && Math.abs(p.x-anchor)<1.4);
    return end ? {x:end.x,z:end.z} : {x:anchor,z:riverZ(anchor)+side*(halfWidth+3)};
  });
}

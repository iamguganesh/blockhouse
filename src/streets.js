import { nearby } from "./nearby.js";
import { surfaces } from "./config.js";
import { local, contains } from "./life.js";
export function roadside(objects, p, range = 3) {
  let best = null,
    distance = range;
  for (const road of objects) {
    if (road.type !== "road" || road.highway || road.controlled || road.cond === 0) continue;
    const x = p.x - road.x,
      z = p.z - road.z,
      c = Math.cos(road.a),
      s = Math.sin(road.a);
    const along = Math.min(
      road.len / 2,
      Math.max(-road.len / 2, x * c - z * s),
    );
    const q = local(road, along, 0),
      d = Math.hypot(p.x - q.x, p.z - q.z);
    if (d < distance) {
      distance = d;
      best = {
        road,
        along,
        ...q,
        lamp: local(
          road,
          along,
          (x * s + z * c < 0 ? -1 : 1) * (road.wide ? 3.22 : 2.12),
        ),
      };
    }
  }
  return best;
}
export function crossing(road) {
  const a = -road.a;
  return {
    ...local(road, road.signal, 0),
    ped: true,
    road,
    arms: [
      { a, main: true },
      { a: a + Math.PI, main: true },
    ],
  };
}
import {seasonIndex} from "./climate.js";
export function roadLoads(objects, population, hour, day) {
  const snowy=seasonIndex(day)===3 && hour<7;
  const sources = objects.filter(
    (o) => o.units || ["store", "factory", "company", "farm"].includes(o.type),
  );
  const peak = (hour >= 7 && hour < 10) || (hour >= 16 && hour < 20);
  const busy = [];
  const roads=objects.filter(o=>o.type==="road" && !o.highway);
  const around=nearby(roads,r=>{
    const x=r.len/2+13, z=16, c=Math.abs(Math.cos(r.a)), s=Math.abs(Math.sin(r.a));
    return {x:r.x,z:r.z,rx:c*x+s*z,rz:s*x+c*z};
  });
  const loads=new Map();
  for(const b of sources) for(const road of around(b)){
    if(!contains(road,b,13)) continue;
    const demand=b.units ? b.units.reduce((sum,u)=>sum+Math.sqrt(u.locals||0)*.4+
      (u.family||[]).reduce((n,p)=>n+(day && p.lastRideDay>=day-1 ? .4 : 1),0),0)
      : b.type==="store"?6:14;
    loads.set(road,(loads.get(road)||0)+demand);
  }
  for (const road of roads) {
    let load = Math.min(40, population / 24);
    load+=loads.get(road)||0;
    const capacity =
      surfaces[road.surface || "asphalt"].capacity *
      (road.level || 1) *
      (road.wide ? 1.5 : 1) *
      Math.max(0.35, (road.cond ?? 100) / 100);
    if (snowy && !road.tunnel) load+=capacity*2;
    if (road.flooded) load += capacity * 0.9;
    road.load = Math.round((100 * load * (peak ? 1.45 : 0.8)) / capacity);
    if (road.load > 100 || road.flooded) busy.push(road);
  }
  return busy;
}
export function speedFactor(net, p) {
  let factor = 1;
  const express=!p.onRamp && net?.express?.find(r=>contains(r,p) &&
      Math.abs(Math.cos(p.angle-r.a))<.25);
  if(express && !express.flooded) factor=1.3;
  if(net?.slowSite && !p.lift && !p.onRamp && contains(net.slowSite,p))
    factor=.55;
  if (!p.lift || express)
    for (const r of net?.busy || [])
      if ((express?r===express:!r.controlled) && contains(r, p))
        factor = Math.min(factor, r.flooded ? 0.4 : Math.max(0.33, 100 / r.load));
  return factor;
}

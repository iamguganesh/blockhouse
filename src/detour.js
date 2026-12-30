import { dist, atDistance, serviceMap } from "./roads.js";

const length=points=>points.slice(1).reduce((sum,p,i)=>sum+dist(p,points[i]),0);
const sameHeading=(a,b)=>Math.cos(a.angle-b.angle)>0.96;

// Replan at the stop line, while there is still enough room for a curve.
// Visitors must stay on a precomputed route with valid ramps and toll markers.
export function turnAway(c,j,streets,cars) {
  if (!streets?.length || c.onRamp || c.lift>0.1 || c.merging || c.mode) return false;
  const indexed=c.detour || c.path || (c.status==="Leaving"?c.road?.departure:c.road?.arrival);
  const path=c.route?.points || indexed;
  if (!path || (!c.route && !path[c.index])) return false;
  const ahead=c.route ? path : [{x:c.x,z:c.z},...path.slice(c.index)];
  const sample=(points,s=0)=>atDistance(points,s+dist(c,j)+3);
  const old=sample(ahead,c.s || 0);
  const open=exit=>dist(old,exit)>2.5 && !cars.some(o=>o!==c && !o.done && !o.queued &&
    !(o.lift>1) && dist(o,exit)<3 && Math.cos(o.angle-exit.angle)>0.5);
  if (c.entry) {
    for (const route of c.entry.routes) {
      if (route===c.route || route.side!==c.side || c.s>=route.len-route.exitLength-6) continue;
      const here=atDistance(route.points,c.s);
      if (dist(here,c)>0.04 || !sameHeading(here,c) || !open(sample(route.points,c.s))) continue;
      c.route=route;
      return true;
    }
    return false;
  }
  // Keep the final driveway, ramp and destination intact. Rejoin the
  // original itinerary on the same side of the road, facing forward.
  const start=c.route ? atDistance(path,c.s) : c;
  const source={type:"bin",x:start.x,z:start.z};
  let end=path.length-1;
  while (end>0 && (path[end].lift!=null || path[end].reverse ||
    (path[end-1]?.lift!=null) || (c.status==="Arriving" && dist(path[end],c.bay)<4))) end--;
  if (!end || dist(path[end],c)<7 || (!c.route && end<c.index)) return false;
  const target={type:"bin",x:path[end].x,z:path[end].z};
  // Penalise the occupied outgoing arm only, never allow a shortcut
  // across terrain or an immediate U-turn into oncoming vehicles.
  const cost=(a,b)=>{
    const len=dist(a,b);
    if (len<0.1 || dist(a,j)>2) return 0;
    const dot=((b.x-a.x)*(old.x-j.x)+(b.z-a.z)*(old.z-j.z))/len;
    return dot>1.6 ? 1000 : 0;
  };
  const alternate=serviceMap([...streets,source,target])(source,target,cost);
  if (!alternate || alternate.length<3 || dist(alternate[0],c)>0.38 ||
      !sameHeading(atDistance(alternate,0),c) || !open(sample(alternate))) return false;
  const last=alternate.at(-1);
  if (dist(last,target)>0.4) return false;
  alternate[0]={x:c.x,z:c.z};
  const points=[...alternate,...path.slice(end+1)];
  if (c.route) {
    c.route={points,len:length(points)};
    c.s=0;
  } else {
    if (c.path) c.path=points;
    else c.detour=points;
    c.index=1;
  }
  return true;
}

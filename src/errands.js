import { dist, serviceMap, atDistance, elevation } from "./roads.js";
import { laneGap, obstructed } from "./spacing.js";
import { stopGap } from "./junctions.js";
import { speedFactor } from "./streets.js";

export const walkingPreference = 24;
const length = path => path.slice(1).reduce((n,p,i) => n+dist(p,path[i]),0);

// Reuse the local road graph within a planning pass. Pickups and drop-offs
// are short walks to the actual lane, never straight lines through buildings.
export function errandPlanner(objects, walkTo, door) {
  let roads;
  const trips = new Map();
  return (start, from, to) => {
    const end = door(to);
    const key = [start.x,start.z,from.id,to.id].join("/");
    if (!trips.has(key)) {
      let foot = dist(start,end) <= walkingPreference ? walkTo(start,end) : null;
      let car;
      if (!foot || length(foot) > walkingPreference) {
        roads ??= serviceMap(objects.filter(o => !o.highway));
        const points = roads(from,to);
        if (points?.length > 1) {
          const len = length(points);
          const pickup = walkTo(start,points[0]);
          const drop = walkTo(points.at(-1),end);
          if (pickup && drop && len > 4 &&
              length(pickup)+length(drop)+len*0.36+5 < (foot ? length(foot) : dist(start,end))) {
            foot = pickup;
            car = { points,len,drop };
          }
        }
      }
      foot ??= walkTo(start,end);
      trips.set(key,foot ? {foot,car} : null);
    }
    const trip = trips.get(key);
    if (!trip) return null;
    const {foot,car} = trip;
    return { path:foot.slice(), car:car && {
      route:{points:car.points,len:car.len}, drop:car.drop.slice(),
      s:0,v:0,queued:true,scale:0.82,...atDistance(car.points,0)
    }};
  };
}

// Only the car is visible during the road leg. It participates in the same
// queues and traffic lights as other drivers, including during fast-forward.
export function advanceErrand(p,dt,net,traffic,bridges) {
  const c = p.shopCar;
  if (!c || p.path?.length || !dt) return;
  if (c.queued) {
    if (traffic.some(o=>o!==c && !o.done && !o.queued && dist(o,c)<3)) {
      p.activity="Waiting for a ride";
      return;
    }
    c.queued=false;
    p.activity="In a car";
  }
  const steps=Math.ceil(dt*20), tick=dt/steps;
  for(let i=0;i<steps;i++) {
    const gap=Math.min(laneGap(c,traffic),
      stopGap(net,c,Math.sin(c.angle),Math.cos(c.angle)));
    c.v=Math.min(8*speedFactor(net,c),c.v+tick*4,Math.sqrt(12*gap));
    const s=Math.min(c.route.len,c.s+Math.min(gap,c.v*tick));
    const pose=atDistance(c.route.points,s);
    pose.lift=elevation(bridges,pose,pose.angle);
    if (obstructed(c,pose,traffic)) {
      c.v=0;
      break;
    }
    Object.assign(c,pose,{s});
    p.x=c.x;
    p.z=c.z;
    if(s>=c.route.len) {
      c.done=true;
      p.activity="Walking";
      p.path=c.drop;
      delete p.shopCar;
      break;
    }
  }
}

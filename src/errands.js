import {expressPose} from "./express.js";
import { dist, serviceMap, atDistance, elevation } from "./roads.js";
import { reverseIfNeeded } from "./intersection.js";
import { laneGap, obstructed } from "./spacing.js";
import { stopGap } from "./junctions.js";
import { speedFactor } from "./streets.js";

export const walkingPreference = 24;
const length = path => path.slice(1).reduce((n,p,i) => n+dist(p,path[i]),0);

// Reuse the local road graph within a planning pass. Pickups and drop-offs
// are short walks to the actual lane, never straight lines through buildings.
export function queueDelay(traffic) {
  const slow=traffic.filter(c=>c && !c.queued && !c.done && !(c.lift>0.5) && (c.v??c.velocity)<2);
  // Estimate queue delay in equivalent metres of free-flow driving.
  function delay(a,b) {
    const dx=b.x-a.x, dz=b.z-a.z, len=Math.hypot(dx,dz);
    if (len<0.01) return 0;
    let penalty=0;
    for (const c of slow) {
      const x=c.x-a.x, z=c.z-a.z, along=x*dx+z*dz;
      if (along>=0 && along<len*len && Math.abs(x*dz-z*dx)<1.6*len &&
          Math.sin(c.angle)*dx+Math.cos(c.angle)*dz>0) penalty+=9;
    }
    return penalty;
  }
  return delay;
}

export function errandPlanner(objects, walkTo, door, traffic=[], rain=false) {
  const delay=queueDelay(traffic);
  const wait=1+traffic.filter(c=>c?.cab && c.queued).length*0.5;
  let roads;
  const trips = new Map();
  return (start, from, to, cab=false, requireCar=false) => {
    const end = door(to);
    const key = [start.x,start.z,from.id,to.id,cab,requireCar].join("/");
    if (!trips.has(key)) {
      let foot = !requireCar && dist(start,end) <= (cab && rain ? 14 : walkingPreference) ? walkTo(start,end) : null;
      let car;
      if (!foot) {
        roads ??= serviceMap(objects);
        const points = roads(from,to,delay);
        if (points?.length > 1) {
          const len = length(points);
          const queue = points.slice(1).reduce((n,b,i)=>n+delay(points[i],b),0);
          const pickup = walkTo(start,points[0]);
          const drop = walkTo(points.at(-1),end);
          if (pickup && drop && len > 4 && ((requireCar && !cab) ||
              length(pickup)+length(drop)+(len+queue)*0.36+5+(cab?wait*2:0) < dist(start,end))) {
            foot = pickup;
            car = { points,len,drop };
          }
        }
      }
      if (!requireCar) foot ??= walkTo(start,end);
      trips.set(key,foot ? {foot,car} : null);
    }
    const trip = trips.get(key);
    if (!trip) return null;
    const {foot,car} = trip;
    return { path:foot.slice(), car:car && {
      ...(cab ? {cab:true,wait} : {}),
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
    if (c.cab) {
      p.activity="Waiting for a cab";
      c.wait=Math.max(0,c.wait-dt);
      if (c.wait || traffic.filter(v=>v.cab && !v.queued && !v.done).length>=4) return;
    }
    if (traffic.some(o=>o!==c && !o.done && !o.queued && dist(o,c)<3)) {
      if (!c.cab) p.activity=c.schoolBus?"Waiting for school bus":"Waiting for a ride";
      return;
    }
    c.queued=false;
    p.activity=c.schoolBus?"On school bus":c.cab?"In a cab":"In a car";
  }
  const steps=Math.ceil(dt*20), tick=dt/steps;
  for(let i=0;i<steps;i++) {
    if (reverseIfNeeded(c,tick,traffic)) {
      p.x=c.x;
      p.z=c.z;
      continue;
    }
    const gap=Math.min(laneGap(c,traffic),
      stopGap(net,c,Math.sin(c.angle),Math.cos(c.angle)));
    c.v=Math.min((c.schoolBus?5:8)*speedFactor(net,c),c.v+tick*4,Math.sqrt(12*gap));
    const s=Math.min(c.route.len,c.s+Math.min(gap,c.v*tick));
    const pose=atDistance(c.route.points,s);
    expressPose(net,c,pose,traffic,tick);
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
      if (c.schoolBus) p.schoolRides=(p.schoolRides||0)+1;
      if (c.cab) p.cabTrips=(p.cabTrips||0)+1;
      p.activity="Walking";
      p.path=c.drop;
      delete p.shopCar;
      break;
    }
  }
}

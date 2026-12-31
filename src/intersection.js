import { turnAway } from "./detour.js";
import { atDistance, dist } from "./roads.js";
import { obstructed, half } from "./spacing.js";
import { ITEMS } from "./config.js";

// Keep references out of saved vehicles and route graphs.
const boxes = new WeakMap(), movements = new WeakMap();
const retreats = new WeakMap(), waiting = new WeakMap();
const live = c => !c.queued && !c.done && !c.loading && c.status !== "Parked" &&
  !c.onRamp && !(c.lift > 0.5);
const pathOf = c => c.route?.points || c.detour || c.path ||
  (c.status === "Leaving" ? c.road?.departure : c.road?.arrival);

export function cover(lights, posts, streets) {
  for (const j of lights) {
    j.officer = null;
    j.streets = streets;
    if (j.ped || j.highway) continue;
    for (const post of posts) {
      if (!post.cond || dist(j,post) > ITEMS[post.type].radius) continue;
      if (!j.officer || post.type === "trafficHQ") j.officer = post;
    }
  }
}

// Follow the driver's actual outgoing lane, including a turn across traffic.
function exitBlocked(c, cars, distance, dx, dz) {
  const path = pathOf(c);
  let exit;
  if (c.route?.points) exit = atDistance(path, c.s + distance);
  else if (path?.[c.index]) {
    let a = c;
    for (let i=c.index; i<path.length; i++) {
      const b=path[i], len=dist(a,b);
      if (len >= distance) {
        exit=atDistance([a,b],distance);
        break;
      }
      distance-=len;
      a=b;
    }
    if (!exit) return false; // destination inside the approach
  } else exit={x:c.x+distance*dx,z:c.z+distance*dz,angle:c.angle};
  return cars.some(o => o!==c && live(o) && Math.cos(o.angle-exit.angle)>0.65 &&
    dist(o,exit)<half(o)+half(c)+0.45);
}

// Only one movement may enter the conflict area. A green light alone
// does not give permission to stop across the other street.
export function entryGap(j,c,d,dx,dz) {
  const box=boxes.get(j);
  if (!box || d>4.4 + Math.max(0,half(c)-1) || d<3.25 || c.onRamp || c.lift>0.5) return Infinity;
  const last=retreats.get(c);
  if (last?.j===j && last.blocker && live(last.blocker) &&
      box.cars.includes(last.blocker) && dist(last.blocker,last)<0.65 && !last.turned)
    {
      if (waiting.get(c)?.j!==j) waiting.set(c,{j,since:box.time});
      waiting.get(c).seen=box.time;
      return Math.max(0,d-3.75);
    }
  if (box.owner===c) return Infinity;
  if (!box.owner && (!box.occupied || box.sole===c) && !box.reverse) {
    if (exitBlocked(c,box.cars,d+3.4,dx,dz)) {
      const queue=waiting.get(c);
      if (!queue || queue.j!==j) waiting.set(c,{j,since:box.time});
      else queue.seen=box.time;
      return Math.max(0,d-3.75);
    }
    waiting.delete(c);
    box.owner=c;
    box.age=0;
    return Infinity;
  }
  return Math.max(0,d-3.75-Math.max(0,half(c)-1));
}

export function watch(j,cars,dt) {
  if (j.ped || j.highway) return;
  let box=boxes.get(j);
  if (!box) boxes.set(j,box={age:0});
  box.cars=cars;
  box.age+=dt;
  box.time=(box.time||0)+dt;
  // If the exit queue persists, turn before entering the conflict area.
  // Replan between movement ticks, never midway through a pose update.
  for (const c of cars) {
    const q=waiting.get(c);
    if (q?.j!==j || q.retryAt>box.time || !live(c) || !pathOf(c) ||
        !(box.time-q.seen<0.5) || dist(c,j)>5 ||
        box.time-q.since<(j.officer?2:5)) continue;
    // A side street blocked during the first attempt can open later.
    q.retryAt=box.time+(j.officer?3:6);
    if (turnAway(c,j,j.streets,cars)) {
      waiting.delete(c);
      retreats.delete(c);
    }
  }
  const inside=cars.filter(c=>live(c) && dist(c,j)<3.3);
  box.occupied=inside.length>0;
  // A lone driver on the detector boundary must not yield to itself.
  box.sole=inside.length===1 ? inside[0] : null;
  if (box.owner && (!cars.includes(box.owner) || !live(box.owner) ||
      dist(box.owner,j)>6.2 || (!inside.includes(box.owner) && box.age>1.8)))
    box.owner=null;
  if (box.reverse && (!cars.includes(box.reverse) || !live(box.reverse) ||
      movements.get(box.reverse)?.j !== j)) box.reverse=null;
  if (box.reverse || j.walkPhase) return;
  // A pre-existing jam can have two drivers already committed. Back the
  // outer one out first. Never order a normal red-light queue to reverse.
  const timeout=j.officer ? (j.officer.type==="trafficHQ"?0.9:1.5) : 3;
  for (const c of inside.sort((a,b)=>dist(b,j)-dist(a,j))) {
    if (!pathOf(c) || c.merging || c.mode || c.pause>0) continue;
    let m=movements.get(c);
    if (!m || m.j!==j || dist(m,c)>0.12) {
      movements.set(c,{j,x:c.x,z:c.z,still:0});
      continue;
    }
    m.still+=dt;
    if (m.still<timeout || m.hold>0) continue;
    const blocker=cars.find(o=>o!==c && live(o) &&
      dist(c,o)<half(c)+half(o)+1.25 &&
      (o.x-c.x)*Math.sin(c.angle)+(o.z-c.z)*Math.cos(c.angle)>0 &&
      Math.cos(c.angle-o.angle)<0.75);
    if (!blocker) continue;
    const prior=retreats.get(c);
    if (prior?.j===j && prior.blocker===blocker && dist(prior,blocker)<0.65) continue;
    // When the tail is packed, first make space one driver at a time.
    // Only enlist stopped followers in the same lane, never cross traffic.
    let driver=c;
    for (let depth=0; depth<4; depth++) {
      const rear=cars.find(o=>o!==driver && live(o) && pathOf(o) && !o.mode &&
        !o.merging && (o.v ?? o.velocity ?? 0)<0.3 &&
        Math.cos(o.angle-driver.angle)>0.95 &&
        dist(driver,o)<half(driver)+half(o)+0.7 &&
        (driver.x-o.x)*Math.sin(driver.angle)+(driver.z-o.z)*Math.cos(driver.angle)>0 &&
        Math.abs((driver.x-o.x)*Math.cos(driver.angle)-(driver.z-o.z)*Math.sin(driver.angle))<0.85);
      if (!rear || movements.get(rear)?.hold>0) break;
      driver=rear;
    }
    if (!previous(driver,0.08,cars)) continue;
    if (driver!==c) {
      movements.set(driver,{j,x:driver.x,z:driver.z,remaining:2.5,still:0,helper:true});
    }
    if (driver===c) retreats.set(c,{j,blocker,x:blocker.x,z:blocker.z});
    box.reverse=driver;
    box.owner=null;
    m.remaining=4.6;
    m.still=0;
    break;
  }
}

function previous(c,step,traffic) {
  const path=pathOf(c);
  let pose;
  if (c.route?.points) {
    if (c.s<step || c.s-step<(c.route.entryLength || 0)) return;
    pose={...atDistance(path,c.s-step),s:c.s-step};
  } else {
    let i=c.index;
    while (i>0 && path[i-1] && dist(c,path[i-1])<0.001) i--;
    if (!i || !path[i-1] || path[i-1].reverse || path[i]?.reverse) return;
    const a=path[i-1];
    pose={...atDistance([a,c],Math.max(0,dist(c,a)-step)),index:i};
  }
  if (pose.rise>0.1 || Math.cos(pose.angle-c.angle)<0.55 ||
      obstructed(c,pose,traffic) || traffic.some(o=>o!==c && !o.queued && !o.done &&
       !(o.lift>1) && dist(o,pose)<dist(o,c) && dist(o,pose)<half(c)+half(o)+0.28 &&
       Math.abs((o.x-pose.x)*Math.cos(pose.angle)-(o.z-pose.z)*Math.sin(pose.angle))<1.1))
    return;
  return pose;
}

export function reverseIfNeeded(c,dt,traffic) {
  const m=movements.get(c);
  if (!m) return false;
  const box=boxes.get(m.j);
  if (box.reverse!==c && !(m.hold>0)) return false;
  c.braking=true;
  if ("velocity" in c) c.velocity=0;
  if ("v" in c) c.v=0;
  if (m.hold>0) { m.hold-=dt; return true; }
  const next=live(c) && !m.j.walkPhase && previous(c,1.35*dt,traffic);
  if (next) {
    m.remaining-=dist(c,next);
    Object.assign(c,next);
  }
  if (!next || m.remaining<=0 || (!m.helper && dist(c,m.j)>3.85)) {
    box.reverse=null;
    const last=retreats.get(c);
    if (!m.helper && last && dist(c,m.j)>3.4)
      last.turned=turnAway(c,m.j,m.j.streets,traffic);
    m.hold=m.helper?4:1.2;
    if (!m.helper && last && last.turned) m.hold=0.45;
    m.still=0;
  }
  return true;
}

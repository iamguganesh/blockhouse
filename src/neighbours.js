import {shiftRoster,trafficDemand} from "./rushHour.js";
import { localSale } from "./shops.js";
import { errandPlanner } from "./errands.js";
// Local trips represent statistical households. No extra census entries,
// wages or personal records. Only request a route for a nearby occupied block.
import { facility, route, walk, binLimit } from "./life.js";
import { person, gesture } from "./models.js";
import { height } from "./config.js";
const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
export function neighbourhoodWalkers(scene) {
  const pool = [];
  const departures=new WeakMap();
  let last = -Infinity,
    index = 0,
    elapsed = 0;
  let travel, roster, shiftKey;
  function clear() {
    travel = roster = null;
    for (const entry of pool) {
      entry.mesh.visible = false;
      entry.home = null;
      delete entry.shopCar;
    }
  }
  function update(s, target, now, dt, lights, cars = false, overview=false, visible=()=>true) {
    if (!s.census?.locals || s.clock < 6 || s.clock > 22) {
      clear();
      return;
    }
    elapsed += dt;
    const limit = s.graphics === "low" ? 6 : 16;
    const peak=trafficDemand(s.clock).peak;
    if (!overview && now - last > (peak?260:420) && dt > 0) {
      last = now;
      const morning=s.clock<12, shift=s.day*2+Number(!morning);
      if(peak && (!roster || shiftKey!==shift)){
        roster=shiftRoster(s.objects);
        shiftKey=shift;
        travel=null;
      }
      const near=o=>distance(o,target)<32 && visible(o);
      const running=new Set(pool.map(e=>e.home));
      const ride=peak && roster.find(r=>!r.failed && !running.has(r.home) &&
        r.work.localStaff>0 && r.work.connected && r.home.connected &&
        s.clock>=(morning?7:16)+r.offset &&
        departures.get(r.home)?.[r.rank]!==shift && (near(r.home)||near(r.work)));
      const homes = ride?[]:s.objects.filter(
        (o) =>
          o.units &&
          o.population &&
          distance(o, target) < 27 && visible(o) &&
          o.units.some((u) => u.locals),
      );
      const home = ride ? ride.home : homes[index++ % homes.length];
      const slot = pool.find((e) => !e.home);
      if (home && !pool.some(p => p.home === home) && (slot || pool.length < limit)) {
        const places = s.objects.filter(
          (o) =>
            o !== home &&
            o.cond > 0 &&
            distance(o, home) < 15 &&
            (o.population ||
              ["park", "school", "busstop", "bank", "bench"].includes(
                o.type,
              )),
        );
        const stamp = s.day * 24 + Math.floor(s.clock);
        const shop = !ride && s.objects.filter(o => localSale(home,o,stamp) &&
          !pool.some(p => p.home && p.dest === o))
          .sort((a,b)=>distance(home,a)-distance(home,b))[0];
        const work=ride?.work;
        const from=work && !morning?work:home;
        const bin=!work && !shop && home.lastBinDay!==s.day && s.clock>=11 &&
          s.objects.find(o=>o.type==="bin" && o.street && o.cond && o.waste<binLimit(o) && distance(o,home)<16);
        const dest = shop || (work && (morning?work:home)) || bin || places[Math.floor(Math.random() * places.length)];
        if (dest) {
          const start = facility(from).entrance;
          const foot = (a,b) => route(s.objects,a,b,0.12,3600);
          if ((work || shop) && cars) travel ??= errandPlanner(s.objects,foot,b=>facility(b).entrance);
          const driveToWork=work && distance(start,facility(dest).entrance)>14;
          const trip = (work || shop) && cars && travel(start,from,dest,false,driveToWork);
          const path = trip?.path || foot(start,facility(dest).entrance);
          const back = shop && trip?.car && travel(facility(shop).entrance,shop,home);
          if(work && !path?.length) ride.failed=true;
          if (path?.length && (work || !trip?.car || back)) {
            if(work){
              const shifts=departures.get(home)||[];
              shifts[ride.rank]=shift;
              departures.set(home,shifts);
            }
            if (shop) {
              home.lastErrand = s.day;
              shop.unshownSales--;
            }
            const id = pool.length + 19;
            const entry = slot || {
              mesh: person(id, 25),
              id,
              activity: "Walking",
              simple: s.graphics === "low",
            };
            if (!slot) {
              pool.push(entry);
              scene.add(entry.mesh);
            }
            Object.assign(entry, start, {
              home,
              dest: shop, goal:dest, origin:from,
              // Paths are stacks. Retrace the actual walk without another search.
              shopCar: trip?.car,
              returnCar: back?.car,
              back: work?null:back?.path || [start, ...path.slice(1).reverse()],
              checkout: 0,
              carryBag: false,
              activity: "Walking",
              path,
              speed: 1.7 + Math.random() * 0.85,
            });
          }
        }
      }
    }
    for (const p of pool) {
      if (!p.home) continue;
      const m = p.mesh;
      m.visible=!overview && visible(p);
      if (p.shopCar && !p.path.length) {
        m.visible=m.visible && p.shopCar.queued;
        continue;
      }
      if (
        !p.path.length &&
        p.dest &&
        p.checkout < 1
      ) {
        p.checkout = Math.min(1, p.checkout + dt / 2.2);
        p.activity = "Shopping";
        m.rotation.y = p.dest.a + Math.PI;
        m.position.y = height(p.x, p.z) + 0.15;
        if(m.visible) gesture(m, p, null, elapsed, false);
        if (p.checkout >= 1) {
          p.goal=p.home;
          p.shopCar = p.returnCar;
          p.path = p.back;
          p.back = null;
          p.activity = "Walking";
          p.carryBag = true;
        }
        continue;
      }
      if (!p.path.length && p.back) {
        if(p.goal?.type==="bin" && p.goal.waste<binLimit(p.goal)){
          p.goal.waste++;
          p.goal.uses=(p.goal.uses||0)+1;
          p.home.lastBinDay=s.day;
        }
        p.goal=p.home;
        p.path = p.back;
        p.back = null;
      }
      if (!p.path.length) {
        m.visible = false;
        p.home = null;
        continue;
      }
      const waiting = walk(p, p.speed * dt, lights);
      if(!m.visible) continue;
      m.position.set(p.x, height(p.x, p.z) + 0.15, p.z);
      m.rotation.y = p.angle || 0;
      p.raining = s.weather === "Rain";
      gesture(m, p, null, elapsed, !waiting);
    }
  }
  return { update, clear, journeys:()=>pool.filter(p=>p.home && (p.path?.length || p.shopCar)), customers: o=>pool.filter(p=>p.home && p.dest===o && p.activity==="Shopping"), riders: () => pool.filter(p=>p.home && p.shopCar) };
}

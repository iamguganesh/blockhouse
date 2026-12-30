import { localSale } from "./shops.js";
import { errandPlanner } from "./errands.js";
// Local trips represent statistical households. No extra census entries,
// wages or personal records. Only request a route for a nearby occupied block.
import { facility, route, walk } from "./life.js";
import { person, gesture } from "./models.js";
import { height } from "./config.js";
const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
export function neighbourhoodWalkers(scene) {
  const pool = [];
  let last = -Infinity,
    index = 0,
    elapsed = 0;
  let travel;
  function clear() {
    travel = null;
    for (const entry of pool) {
      entry.mesh.visible = false;
      entry.home = null;
      delete entry.shopCar;
    }
  }
  function update(s, target, now, dt, lights, cars = false) {
    if (!s.census?.locals || s.clock < 6 || s.clock > 22) {
      clear();
      return;
    }
    elapsed += dt;
    const limit = s.graphics === "low" ? 6 : 16;
    if (now - last > 420 && dt > 0) {
      last = now;
      const homes = s.objects.filter(
        (o) =>
          o.units &&
          o.population &&
          distance(o, target) < 27 &&
          o.units.some((u) => u.locals),
      );
      const home = homes[index++ % homes.length];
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
        const shop = s.objects.filter(o => localSale(home,o,stamp) &&
          !pool.some(p => p.home && p.dest === o))
          .sort((a,b)=>distance(home,a)-distance(home,b))[0];
        const dest = shop || places[Math.floor(Math.random() * places.length)];
        if (dest) {
          const start = facility(home).entrance;
          const foot = (a,b) => route(s.objects,a,b,0.12,3600);
          if (shop && cars) travel ??= errandPlanner(s.objects,foot,b=>facility(b).entrance);
          const trip = shop && cars && travel(start,home,shop);
          const path = trip?.path || foot(start,facility(dest).entrance);
          const back = trip?.car && travel(facility(shop).entrance,shop,home);
          if (path?.length && (!trip?.car || back)) {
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
              dest: shop,
              // Paths are stacks. Retrace the actual walk without another search.
              shopCar: trip?.car,
              returnCar: back?.car,
              back: back?.path || [start, ...path.slice(1).reverse()],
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
      if (p.shopCar && !p.path.length) {
        m.visible=p.shopCar.queued;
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
        gesture(m, p, null, elapsed, false);
        if (p.checkout >= 1) {
          p.shopCar = p.returnCar;
          p.path = p.back;
          p.back = null;
          p.activity = "Walking";
          p.carryBag = true;
        }
        continue;
      }
      if (!p.path.length && p.back) {
        p.path = p.back;
        p.back = null;
      }
      if (!p.path.length) {
        m.visible = false;
        p.home = null;
        continue;
      }
      const waiting = walk(p, p.speed * dt, lights);
      m.position.set(p.x, height(p.x, p.z) + 0.15, p.z);
      m.rotation.y = p.angle || 0;
      m.visible = true;
      p.raining = s.weather === "Rain";
      gesture(m, p, null, elapsed, !waiting);
    }
  }
  return { update, clear, customers: o=>pool.filter(p=>p.home && p.dest===o && p.activity==="Shopping"), riders: () => pool.filter(p=>p.home && p.shopCar) };
}

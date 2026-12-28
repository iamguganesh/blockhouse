// Short local trips represent statistical households. No extra census entries,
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
  function clear() {
    for (const entry of pool) {
      entry.mesh.visible = false;
      entry.home = null;
    }
  }
  function update(s, target, now, dt, lights) {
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
      if (home && (slot || pool.length < limit)) {
        const local = s.objects.filter((b) => b.len || distance(home, b) < 27);
        const places = local.filter(
          (o) =>
            o !== home &&
            o.cond > 0 &&
            distance(o, home) < 15 &&
            (o.population ||
              ["park", "store", "school", "busstop", "bank", "bench"].includes(
                o.type,
              )),
        );
        const dest = places[Math.floor(Math.random() * places.length)];
        if (dest) {
          const start = facility(home).entrance;
          const path = route(local, start, facility(dest).entrance, 0.12, 900);
          if (path?.length > 2) {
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
      if (!p.path.length || distance(p, target) > 35) {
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
  return { update, clear };
}

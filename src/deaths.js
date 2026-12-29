import { seasonIndex, seasons } from "./climate.js";
import { plotCount, plotLimit, placeMemorial } from "./capacity.js";

// Causes are resolved at the simulation tick, never inferred later in the UI.
export function hazard(s, home, person, random) {
  const e = s.incident;
  const accident = {
    firehouse: "House fire",
    pump: "Flood",
    shelter: "Earthquake",
  }[e?.service];
  if (
    accident &&
    !e.epicenter &&
    e.target === home.id &&
    !e.safe &&
    !e.fatality &&
    random() < 0.08
  ) {
    e.fatality = true;
    return accident;
  }
  const exposed =
    !home.clinic &&
    (home.supplies?.water?.received < home.supplies?.water?.need ||
      person?.health < 55);
  if (exposed && s.weather === "Snow" && random() < 0.003) return "Winter cold";
  if (
    exposed &&
    seasonIndex(s.day) === 1 &&
    s.weather === "Clear" &&
    random() < 0.002
  )
    return "Summer heat";
  if (person?.health <= 35 && !home.clinic && random() < 0.001)
    return "Illness";
}
export function logDeath(s, home, unit, person, cause) {
  const id = (s.nextDeath = (s.nextDeath || 0) + 1);
  const entry = {
    id,
    name: person?.name || "Resident " + id,
    age: person?.age,
    day: s.day,
    season: seasons[seasonIndex(s.day)],
    weather: s.weather,
    cause,
    home: home.id,
    x: home.x,
    z: home.z,
    room: home.units.indexOf(unit) + 1,
    local: !person,
    kin: unit.family?.filter((p) => p !== person).map((p) => p.id),
  };
  if (s.peak >= 7500 || s.objects.some((b) => b.type === "graveyard")) {
    (s.pickups ??= []).push(entry);
  } else archive(s, entry);
  return entry;
}
function archive(s, entry, grave) {
  delete entry.kin;
  entry.site = grave?.id;
  entry.completed = s.day;
  const log = (s.deathLog ??= []);
  log.unshift(entry);
  if (log.length > 100) log.length = 100;
}
export function dispatchHearses(s, route, send) {
  if (!s.pickups?.length) return;
  const busy = new Set(),
    taken = new Set();
  for (const t of s.trips || [])
    if (t.kind === "hearse" && !t.done) {
      busy.add(t.base);
      taken.add(t.caseId);
    }
  const sites = s.objects.filter(
    (b) =>
      b.type === "graveyard" &&
      b.cond &&
      plotCount(b) < plotLimit(b) &&
      !busy.has(b.id),
  );
  if (!sites.length) return;
  const homes = new Map(s.objects.filter((b) => b.units).map((b) => [b.id, b]));
  const blocked = new Set();
  for (const entry of s.pickups) {
    if (taken.has(entry.id) || blocked.has(entry.home)) continue;
    const home = homes.get(entry.home);
    if (!home) continue;
    let best,
      score = Infinity;
    for (const grave of sites) {
      if (busy.has(grave.id)) continue;
      const path = route(grave, home);
      if (!path) continue;
      let distance = 0;
      for (let i = 1; i < path.length; i++)
        distance += Math.hypot(
          path[i].x - path[i - 1].x,
          path[i].z - path[i - 1].z,
        );
      if (distance < score) {
        score = distance;
        best = { grave, path };
      }
    }
    if (!best) {
      blocked.add(entry.home);
      continue;
    }
    const { grave, path } = best;
    send(grave, home, path).caseId = entry.id;
    busy.add(grave.id);
    if (sites.every((g) => busy.has(g.id))) break;
  }
}
export function inter(s, t, grave) {
  const i = s.pickups?.findIndex((m) => m.id === t.caseId) ?? -1;
  if (i < 0 || !grave.cond || plotCount(grave) >= plotLimit(grave))
    return false;
  const [entry] = s.pickups.splice(i, 1);
  if (entry.local) grave.localPlots = (grave.localPlots || 0) + 1;
  else placeMemorial(s, grave, entry);
  archive(s, entry, grave);
  return true;
}

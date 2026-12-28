export const plotLimit = (o) => 30 * (o.level || 1);
export const plotCount = (o) =>
  (o.memorials?.length || 0) + (o.localPlots || 0);
export const wallLimit = (o) => (o.wall ? 120 * (o.level || 1) : 0);
export const wallCount = (o) =>
  (o.wallNames?.length || 0) + (o.wallLocals || 0);
export const waiting = (s) =>
  (s.pickups?.length || 0) +
  (s.funeralQueue?.length || 0) +
  (s.localQueue || 0);
export const inUse = (s, o) =>
  !!(
    s.pickups?.some((m) => m.home === o.id) ||
    (o.type === "bin" &&
      (o.waste || s.trips?.some((t) => t.to === o.id || t.cargo?.[o.id]))) ||
    o.stored ||
    plotCount(o) ||
    wallCount(o) ||
    s.trips?.some((t) => t.base === o.id || t.transfer === o.id)
  );
export function placeMemorial(s, site, m) {
  (site.memorials ??= []).push({ name: m.name, day: m.day });
  if (m.kin?.length) {
    const family = new Set(m.kin);
    for (const home of s.objects)
      for (const u of home.units || [])
        for (const p of u.family || [])
          if (family.has(p.id)) p.memorial = site.id;
  }
}
// An optional memorial wall frees plots without erasing names or family visits.
export function serveBurials(s) {
  const queue = s.funeralQueue || [];
  for (const o of s.objects) {
    if (o.type !== "graveyard" || !o.cond) continue;
    const room = wallLimit(o) - wallCount(o);
    if (
      room > 0 &&
      (plotCount(o) >= plotLimit(o) || waiting(s) > plotLimit(o) - plotCount(o))
    ) {
      const names = (o.memorials || []).splice(0, room);
      if (names.length) (o.wallNames ??= []).push(...names);
      const count = Math.min(room - names.length, o.localPlots || 0);
      if (count) {
        o.wallLocals = (o.wallLocals || 0) + count;
        o.localPlots -= count;
      }
    }
    // A large backlog can fill both new niches and plots in one pass.
    const freePlots = Math.max(
      0,
      plotLimit(o) -
        plotCount(o) -
        Number(!!s.trips?.some((t) => t.kind === "hearse" && t.base === o.id)),
    );
    const niches = Math.min(
      wallLimit(o) - wallCount(o),
      Math.max(0, queue.length + (s.localQueue || 0) - freePlots),
    );
    const locals = Math.min(niches, s.localQueue || 0);
    if (locals > 0) {
      o.wallLocals = (o.wallLocals || 0) + locals;
      s.localQueue -= locals;
    }
    for (let i = locals; i < niches && queue.length; i++) {
      const m = queue.shift();
      placeMemorial(s, o, m);
      (o.wallNames ??= []).push(o.memorials.pop());
    }
    let free = freePlots;
    while (queue.length && free > 0) {
      placeMemorial(s, o, queue.shift());
      free--;
    }
    const count = Math.min(free, s.localQueue || 0);
    if (count > 0) {
      o.localPlots = (o.localPlots || 0) + count;
      s.localQueue -= count;
    }
  }
}

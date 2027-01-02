import {rampDepends} from "./flyover.js";
import { inUse } from "./capacity.js";
import { countUnit, record } from "./census.js";
import { releasePlots } from "./zone.js";

// Recheck the object itself: a simulation tick can change the selected lot
// or its position in the object list while the confirmation is open.
export function demolitionPlan(s, o) {
  if (!s.objects.includes(o)) return { reason: "This selection is no longer here." };
  if (o.type==="bin" && o.street) return {reason:"Shared bins move with their street."};
  if(o.type==="granary" && o.grain) return {reason:"Sell the stored grain or move this building first."};
  if(o.type==="farm" && o.fieldGrain) return {reason:"Connect farm storage to clear the harvest first."};
  if (o.fixed || o.highway) return { reason: "The starting highway is protected." };
  if(rampDepends(s.objects,o)) return {reason:"Remove the attached flyover ramps first."};
  if (o.deed) return {reason:"Resident-owned home. Buy it back before demolition."};
  if (o.investor) return { reason: "This property belongs to an investor." };
  if (inUse(s, o)) return { reason: "This site is in use. Empty it or wait for service to finish." };
  if (s.incident?.evacuation?.trips?.some(t => t.site === o.id || t.home === o.id))
    return { reason: "Wait until the evacuation ends." };
  const residents = (o.units || []).reduce((n, u) => n + countUnit(u), 0);
  const plots = o.type === "road"
    ? (s.zones || []).flatMap(z => z.grid ? z.plots.filter(p => p[5] === o.id) : [])
    : [];
  return { residents, plots };
}

export function demolish(s, o, confirmed) {
  const plan = demolitionPlan(s, o);
  if (plan.reason || !confirmed?.plots || confirmed.residents !== plan.residents ||
      confirmed.plots.length !== plan.plots.length ||
      plan.plots.some((p, i) => p !== confirmed.plots[i])) return false;

  if (plan.residents) record(s, "departures", plan.residents);
  if (o.type === "road") {
    for (const zone of [...(s.zones || [])])
      if (zone.grid) releasePlots(s, zone, p => p[5] === o.id);
    // Surviving buildings can reconnect to another or replacement street.
    for (const building of s.objects)
      if (building.roadId === o.id) delete building.roadId;
  }
  s.objects.splice(s.objects.indexOf(o), 1);
  if (s.homeOffer?.home === o.id) delete s.homeOffer;
  if (s.lastBuild?.id === o.id) delete s.lastBuild;
  if (s.shuttle?.id === o.id) delete s.shuttle;
  return true;
}

// Validate every selected site before changing the first one.
export function demolishGroup(s, entries) {
  if (!entries.length || new Set(entries.map(e=>e.o)).size!==entries.length) return false;
  for (const {o,plan} of entries) {
    const current=demolitionPlan(s,o);
    if (current.reason || !plan?.plots || current.residents!==plan.residents ||
        current.plots.length!==plan.plots.length ||
        current.plots.some((p,i)=>p!==plan.plots[i])) return false;
  }
  for (const {o,plan} of entries) demolish(s,o,plan);
  return true;
}

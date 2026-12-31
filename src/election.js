import { estimatedAdults } from "./census.js";
import { assess } from "./wellbeing.js";

export const monthOf = s => Math.ceil(s.day / 30);
export const pollsOpen = s => s.day > 0 && s.day % 30 === 0 &&
  s.election?.month !== monthOf(s) && s !== globalThis.blockhouseVisit;

// Round across the entire city so a building with many small units gets
// the same adult estimate as one with the same number in larger units.
function electorate(s, vote) {
  let locals = 0, named = 0;
  for (const home of s.objects) {
    if (!home.units || home.abandoned) continue;
    for (const u of home.units) {
      if (u.occupied) {
        for (const p of u.family || []) if (p.age >= 18) {
          named++;
          vote?.(home, 1, p);
        }
      } else if (u.locals) {
        const before = estimatedAdults(locals);
        locals += u.locals;
        const adults = estimatedAdults(locals) - before;
        if (adults) vote?.(home, adults);
      }
    }
  }
  return { eligible: named + estimatedAdults(locals), estimated: estimatedAdults(locals) };
}
export const voterCount = s => electorate(s);

const advice = {
  water: "Restore water supply",
  power: "Restore electricity",
  pollution: "Reduce air pollution",
  noise: "Separate noisy sites from homes",
  traffic: "Ease traffic near homes",
  waste: "Improve sewage and waste collection",
  taxes: "Review high taxes",
  clinic: "Improve healthcare access",
  safety: "Provide police coverage",
  social: "Create places to meet",
  parks: "Add neighbourhood parks",
};
export function startElection(s) {
  if (!pollsOpen(s)) return;
  const concerns = new Map();
  assess(s, concerns);
  let approve = 0, fraction = 0;
  const issues = new Map();
  const { eligible, estimated } = electorate(s, (home, count, p) => {
    let yes;
    if (p) {
      // Replace the block's average mood with this adult's own experience.
      const score = concerns.get(home).base + (p.mood || 0) * .3;
      yes = Number(!home.noiseConflict && score >= 50);
    } else {
      // Statistical households have no individual profiles. Carry fractional
      // approval forward instead of rounding every small household separately.
      fraction += count * Math.max(0, home.satisfaction) / 100;
      yes = Math.round(fraction);
      fraction -= yes;
    }
    approve += yes;
    if (count > yes) {
      const reasons = concerns.get(home).issues;
      for (const key of p?.lonely ? ["social", ...reasons] : reasons)
        issues.set(key, (issues.get(key) || 0) + count - yes);
    }
  });
  if (!eligible) return;
  const priorities = [...issues].sort((a,b)=>b[1]-a[1]).slice(0,2).map(([key])=>key);
  return s.election = { month: monthOf(s), eligible, estimated, approve, priorities };
}

export function resultCard(r) {
  if (!r) return "";
  const change = r.eligible - r.approve;
  const passed = r.approve > change;
  const percent = 100 * r.approve / r.eligible;
  const displayed = percent !== 50 && Math.abs(percent-50)<.05
    ? (passed ? "Over 50" : "Under 50") : Number(percent.toFixed(1));
  const prompts = r.priorities.filter(k=>Object.hasOwn(advice,k)).map(k=>advice[k]);
  return `<section class="voteResult">
    <small>Month ${Number(r.month)} · ${Number(r.eligible)} votes · ${Number(r.estimated)} estimated</small>
    <b>${displayed}% approval</b> · ${passed ? "City approved" : "Needs improvement"}
    <aside aria-hidden="true"><i style="width:${percent}%"></i></aside>
    <span>Satisfied ${Number(r.approve)}</span><span>Want change ${change}</span>
    ${prompts.length ? "<small>Voter priorities · "+prompts.join(" · ")+"</small>" : ""}
  </section>`;
}

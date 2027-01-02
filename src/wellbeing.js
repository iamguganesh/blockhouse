import { countUnit, leased, totals } from "./census.js";
// Sample once per household block, never per render frame. A resident in a
// crowded building has the same vote as one in a detached house.
const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
export const unhappy = 40;
export function assess(s, election) {
  totals(s);
  const services = s.objects.filter(
    (o) => o.cond && ["security", "firehouse", "park"].includes(o.type),
  );
  const police = services.some(b=>b.type==="security");
  const fire = services.some(b=>b.type==="firehouse");
  const queues = s.objects.filter(
    (o) => o.type === "road" && o.load > 100 && o.cond,
  );
  const tax =
    (s.economy?.fees ? 2 : 0) +
    Math.max(0, (s.economy?.taxRate ?? 100) - 100) * 0.94;
  let total = 0,
    count = 0,
    jobs = 0,
    employed = 0;
  for (const o of s.objects) {
    if (!o.abandoned && o.connected && o.cond) {
      jobs += o.jobs || 0;
      employed += (o.staff || 0) + (o.localStaff || 0);
    }
    if (!o.units) continue;
    const near = (kind, r) =>
      services.some(
        (b) =>
          b.type === kind &&
          Math.hypot(b.x - o.x, b.z - o.z) <= r * (b.funding ?? 1),
      );
    const jam = queues.some((r) => {
      const dx = o.x - r.x,
        dz = o.z - r.z,
        c = Math.cos(r.a),
        sn = Math.sin(r.a);
      return (
        Math.abs(dx * c - dz * sn) <= r.len / 2 + 5 &&
        Math.abs(dx * sn + dz * c) < 7
      );
    });
    const supplied = (k) => {
      const u = o.supplies?.[k];
      return u?.need ? Math.min(1, u.received / u.need) : Number(!!o.connected);
    };
    const park = near("park", 15);
    const local =
      18 +
      (o.pantryUntil>=s.day ? 5 : 0) +
      22 * supplied("water") +
      22 * supplied("solar") +
      (o.clinic ? 10 : 0) +
      (o.rich || police ? 10 : 0) +
      (fire ? 6 : 0) +
      (park ? 7 : 0) +
      (o.hall ? 8 : 0) +
      (o.school ? 5 : 0) -
      (o.environment?.air || 0) -
      (o.environment?.noise || 0) -
      (jam ? 14 : 0) -
      (o.odor || 0) -
      tax;
    if (election) {
      const issues = [];
      if (supplied("water")<1) issues.push("water");
      if (supplied("solar")<1) issues.push("power");
      if (o.odor) issues.push("waste");
      if (o.environment?.air) issues.push("pollution");
      if (o.noiseConflict || o.environment?.noise) issues.push("noise");
      if (jam) issues.push("traffic");
      if (tax>2) issues.push("taxes");
      if (!o.clinic) issues.push("clinic");
      if (!o.rich && !police) issues.push("safety");
      if (!park) issues.push("parks");
      election.set(o, {base:local, issues});
    }
    let pop = 0,
      mood = 0;
    for (const u of o.units)
      if (leased(u)) {
        pop += countUnit(u);
        for (const p of u.family || []) mood += p.mood || 0;
      }
    o.satisfaction = clamp(local + (pop ? (mood / pop) * 0.3 : 0));
    if (o.noiseConflict) o.satisfaction = Math.min(39-o.environment.noise,o.satisfaction);
    count += pop;
    total += pop * o.satisfaction;
  }
  s.satisfaction = count ? clamp(total / count) : clamp(65 - tax);
  s.jobAccess = jobs > 0 && (jobs > employed || employed >= count * 0.25);
  return s.satisfaction;
}
export function growthFactor(s) {
  if (!s.economy || s.satisfaction == null) return 1;
  if (s.satisfaction < unhappy) return 0;
  return Math.min(
    1.45,
    0.42 + (s.satisfaction - unhappy) * 0.015 + (s.jobAccess ? 0.24 : 0),
  );
}

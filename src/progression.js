// Core tiers are scaled to individual simulated residents. Regional projects
// keep their own larger thresholds in config.js.
export const stages = [
  [
    0,
    "Little Hamlet",
    0,
    "Starter roads, water, power and low-density zoning",
    [],
  ],
  [
    5,
    "Worthy Village",
    2500,
    "Landfill, shops, parking, security, parks and street furniture",
    [
      "landfill",
      "store",
      "parking",
      "security",
      "park",
      "bench",
      "lamp",
      "gate",
      "fence",
    ],
  ],
  [
    20,
    "Tiny Town",
    5000,
    "Clinic, fire station, school, bank, buses and traffic lights",
    ["clinic", "firehouse", "school", "bank", "busstop", "busstand", "signal"],
  ],
  [
    35,
    "Boom Town",
    8500,
    "Apartments, university, utility extensions, recycling, theatre and four lanes",
    ["apartments", "university", "extension", "recycling", "theatre", "wide"],
  ],
  [
    100,
    "Big City",
    15000,
    "Metro, tunnels, pumps, cemetery, tolls, premium housing and cinemas",
    [
      "metro",
      "tunnel",
      "pump",
      "graveyard",
      "toll",
      "rich",
      "richApartments",
      "cinema",
      "comedy",
    ],
  ],
  [
    250,
    "Metropolis",
    30000,
    "Railway and disaster shelter",
    ["rail", "shelter"],
  ],
].map(([unlock, name, bonus, description, keys]) => ({
  unlock,
  name,
  bonus,
  keys,
  special: name + " · " + description,
}));
export const tierAt = (peak) =>
  stages.findLast((t) => t.unlock <= peak) ?? stages[0];
export function advance(s, population) {
  const peak = s.peak || 0;
  s.peak = Math.max(peak, population);
  const earned = stages.filter((t) => t.unlock > peak && t.unlock <= s.peak);
  const bonus = earned.reduce((sum, t) => sum + t.bonus, 0);
  s.money += bonus;
  return { earned, bonus };
}
const levels = new Map(stages.flatMap((m) => m.keys.map((k) => [k, m.unlock])));
export const wasteStart = levels.get("landfill");
export function requirement(spec) {
  if (spec.unlock) return spec.unlock;
  if (spec.type === "road" && spec.tunnel) return levels.get("tunnel");
  if (spec.type === "road" && spec.wide) return levels.get("wide");
  if (spec.commercial || spec.industrial) return 0;
  const key = spec.roomsPerFloor
    ? spec.rich
      ? "richApartments"
      : "apartments"
    : spec.rich
      ? "rich"
      : spec.type;
  return levels.get(key) ?? 0;
}
export function collectionEnabled(s) {
  return (
    (s.peak || 0) >= wasteStart ||
    s.objects.some((o) => o.type === "landfill" || o.type === "recycling")
  );
}
export function nextStage(items, peak) {
  const next = items.find((m) => m.unlock > peak);
  if (!next) return null;
  return {
    unlock: next.unlock,
    special: items
      .filter((m) => m.unlock === next.unlock)
      .map((m) => m.special)
      .join(" · "),
  };
}

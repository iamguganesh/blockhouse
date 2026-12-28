// Regional milestones count occupied residents, including statistical households.
export const stages = [
  [
    0,
    "Little Hamlet",
    0,
    "Local roads, shops, homes, water and power",
    ["store", "lamp", "gate", "parking"],
  ],
  [
    500,
    "Worthy Village",
    12000,
    "Farms, generator, clinic, parks and waste collection",
    ["farm", "clinic", "park", "bench", "bin", "landfill"],
  ],
  [
    1500,
    "Tiny Town",
    22000,
    "Night market, schools, police, fire response and traffic lights",
    ["school", "security", "firehouse", "signal", "nightmarket"],
  ],
  [
    4000,
    "Boom Town",
    40000,
    "Apartments, buses, four lanes, utility extensions and recycling",
    ["apartments", "busstop", "busstand", "wide", "extension", "recycling"],
  ],
  [
    7500,
    "Busy Town",
    55000,
    "General hospital, banks, theatre and flood pumps",
    ["bank", "theatre", "pump", "graveyard"],
  ],
  [
    12000,
    "Big Town",
    70000,
    "University, cinemas, premium homes and metro",
    ["university", "cinema", "comedy", "rich", "richApartments", "metro"],
  ],
  [
    20000,
    "Small City",
    95000,
    "Rail, tunnels and roundabouts",
    ["rail", "tunnel"],
  ],
  [35000, "Big City", 130000, "Towers, flyovers and tolls", ["toll"]],
  [
    50000,
    "Great City",
    170000,
    "Regional emergency shelter and expanded power grid",
    ["shelter"],
  ],
  [
    75000,
    "Metropolis",
    210000,
    "Sky residences and metropolitan utilities",
    [],
  ],
  [100000, "Megalopolis", 300000, "Centenary spire landmark", []],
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

// Keep rank bonuses and simulation load separate from construction permits.
export const stages = [
  [0, "Little Hamlet", 0, "Local roads, shops, homes, water and power"],
  [500, "Worthy Village", 12000, "waste collection begins"],
  [1500, "Tiny Town", 22000, "Company offers"],
  [4000, "Boom Town", 40000, "Expanded utilities"],
  [7500, "Busy Town", 55000, "Flood season"],
  [12000, "Big Town", 70000, "Utility network expansion"],
  [20000, "Small City", 95000, "City grant"],
  [35000, "Big City", 130000, "Expanded waste collection"],
  [50000, "Great City", 170000, "Earthquake risk and expanded grid"],
  [75000, "Metropolis", 210000, "Metropolitan utilities"],
  [100000, "Megalopolis", 300000, "Regional grant"],
].map(([unlock, name, bonus, description]) => ({
  unlock, name, bonus, special: name + " · " + description,
}));

export const permits = [
  [25, "Parks and benches", ["park", "bench"]],
  [50, "Farms, storage and clinics", ["farm", "granary", "clinic"]],
  [75, "Apartments", ["apartments"]],
  [100, "Tolls and traffic lights", ["toll", "signal"]],
  [150, "Schools, police and fire stations", ["school", "security", "firehouse"]],
  [200, "Night market and buses", ["nightmarket", "busstop", "busstand"]],
  [250, "Four-lane roads", ["wide"]],
  [275, "Old Palace", ["palace"]],
  [300, "Utility extensions", ["extension"]],
  [500, "Landfill and recycling", ["landfill", "recycling"]],
  [550, "Grand Park", ["gardens"]],
  [600, "Community bank and theatre", ["bank", "theatre"]],
  [750, "Flood pumps and graveyards", ["pump", "graveyard"]],
  [900, "Cinema and comedy club", ["cinema", "comedy"]],
  [1000, "University and premium housing", ["university", "rich", "richApartments"]],
  [1200, "Subway stations", ["metro"]],
  [1500, "Tunnels", ["tunnel"]],
  [1800, "Railway stations", ["rail"]],
  [2500, "Towers", ["tower"]],
  [3000, "Earthquake bunkers", ["shelter"]],
].map(([unlock, special, keys]) => ({ unlock, special, keys }));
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
const levels = new Map(permits.flatMap((m) => m.keys.map((k) => [k, m.unlock])));
export const farmStart = levels.get("farm");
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

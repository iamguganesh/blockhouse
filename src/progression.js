// Household-scale milestones. Existing public buildings, disaster responses
// and late-game projects retain their own thresholds.
export const stages = [
  [2, "Pocket parks", ["park", "bench"]],
  [5, "Landfill & garbage trucks", ["landfill"]],
  [5, "Local shops & parking", ["store", "parking"]],
  [8, "Street lamps, gates & fences", ["lamp", "gate", "fence"]],
  [15, "Bus routes", ["busstop", "busstand"]],
  [20, "Bank & traffic signals", ["bank", "signal"]],
  [25, "Apartments", ["apartments"]],
  [35, "Theatre & four-lane roads", ["theatre", "wide"]],
  [45, "Recycling trucks", ["recycling"]],
  [50, "Cinema & toll booths", ["cinema", "toll"]],
  [75, "Premium homes & comedy clubs", ["rich", "comedy"]],
  [100, "University & premium apartments", ["university", "richApartments"]],
  [150, "Subway", ["metro"]],
  [250, "Railway", ["rail"]],
].map(([unlock, special, keys]) => ({ unlock, special, keys }));
const levels = new Map(stages.flatMap((m) => m.keys.map((k) => [k, m.unlock])));
export const wasteStart = levels.get("landfill");
export function requirement(spec) {
  if (spec.unlock) return spec.unlock;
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

import { capitalCost } from "./economy.js";
import { ITEMS, price } from "./config.js";
const fixedPrices = new Set([
  "tree","maple","blossom","ginkgo","lavender","hedge",
  "bench",
  "fence",
  "lamp",
  "gate",
  "circle",
  "bridge",
  "company",
  "factory",
]);
function category(o) {
  if (ITEMS[o.type].line || fixedPrices.has(o.type)) return null;
  return o.type === "flat" && o.roomsPerFloor ? "apartment" : o.type;
}
export function recordPurchase(s, o, n = 1) {
  const key = category(o);
  if (!key) return;
  const counts = (s.purchases ??= {});
  counts[key] = (counts[key] || 0) + n;
}
export function initPurchases(s) {
  if (s.purchases) return;
  s.purchases = {};
  for (const o of s.objects) recordPurchase(s, o);
  for (const z of s.zones || [])
    if (!z.investor)
      recordPurchase(
        s,
        {
          type: z.kind === "store" ? "store" : "flat",
          roomsPerFloor: z.kind === "apartment" ? 5 : 0,
        },
        z.plots.length,
      );
}
export function quote(s, o, n = 1) {
  const key = category(o),
    base = s.economy ? capitalCost(o) : price(o);
  if (!key) return base * n;
  const previous = s.purchases?.[key] || 0;
  // Sum successive 5% steps, including plots waiting for construction.
  return Math.round(
    base * n + Math.round(base / 20) * (previous * n + (n * (n - 1)) / 2),
  );
}
export function reversePurchase(s, o) {
  const key = category(o);
  if (key && s.purchases?.[key]) s.purchases[key]--;
}

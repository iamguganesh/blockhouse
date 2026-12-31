// Radii in world metres. One shared audio voice, irrespective of plant count.
const sources = new WeakMap();
export const setback = o => o.type === "factory" ? 10 :
  o.type === "solar" ? (o.generator ? 11 : o.regional ? 9 : 7) : 0;
export const radius = (o) => (o.generator ? 26 : o.regional ? 19 : 11);
export const strength = (o) => (o.generator ? 32 : o.regional ? 20 : 12);
export const active = (o) =>
  o.type === "solar" && o.cond > 0 && o.attached && o.capacity > 0;
export const falloff = (o, d) => Math.max(0, 1 - d / radius(o));
export function indexPower(s) {
  const plants = s.objects.filter(active);
  sources.set(s, plants);
  return plants;
}
export function powerMix(s, target, zoom) {
  let loudest = 0,
    hz = 100;
  for (const o of sources.get(s) || []) {
    if (!active(o)) continue;
    const d = Math.hypot(o.x - target.x, o.z - target.z);
    const volume = (falloff(o, d) * strength(o)) / 32;
    if (volume > loudest) {
      loudest = volume;
      hz = o.generator ? 65 : 100;
    }
  }
  return { hz, gain: loudest * Math.min(1, zoom) * 0.085 };
}

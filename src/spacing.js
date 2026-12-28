// Centre-to-bumper distances in road units. Keep the same policy for each fleet.
const half = (v) =>
  v.mode === "Bus"
    ? 1.95
    : v.truck
      ? 1.51
      : v.kind
        ? v.kind === "security" || v.kind === "patrol"
          ? 1.15
          : v.kind === "hearse"
            ? 1.39
            : 1.59
        : v.scale || 0.97;
export function laneGap(car, traffic, angle = car.angle) {
  const dx = Math.sin(angle),
    dz = Math.cos(angle),
    nose = half(car);
  let limit = Infinity;
  for (const other of traffic) {
    if (
      other === car ||
      other.queued ||
      other.done ||
      other.status === "Parked" ||
      Math.abs((other.lift || 0) - (car.lift || 0)) > 1.1
    )
      continue;
    const x = other.x - car.x,
      z = other.z - car.z;
    if (Math.abs(x) > 10 || Math.abs(z) > 10) continue;
    const ahead = x * dx + z * dz;
    if (ahead <= 0) continue;
    const lateral = Math.abs(x * dz - z * dx);
    if (lateral > 3) continue;
    const alignment = Math.cos(other.angle - angle);
    if (alignment < -0.65) continue;
    const length = half(other);
    if (alignment > 0.65 && lateral < 0.96) {
      limit = Math.min(limit, ahead - nose - length - 0.38);
    } else if (alignment <= 0.65 && lateral < length + 0.48) {
      // The vehicle already inside the crossing clears first.
      const theirGap = -x * Math.sin(other.angle) - z * Math.cos(other.angle);
      if (
        theirGap > 0 &&
        (theirGap > ahead + 0.02 ||
          (Math.abs(theirGap - ahead) <= 0.02 && car.angle < other.angle))
      )
        continue;
      limit = Math.min(limit, ahead - nose - 0.62);
    }
  }
  return Math.max(0, limit);
}
// Check the next pose too: a tangent alone misses a stopped vehicle on a bend.
export function obstructed(car, next, traffic) {
  const dx = Math.sin(next.angle),
    dz = Math.cos(next.angle);
  for (const o of traffic) {
    if (
      o === car ||
      o.queued ||
      o.done ||
      o.status === "Parked" ||
      Math.abs((o.lift || 0) - (next.lift ?? car.lift ?? 0)) > 1.1
    )
      continue;
    const x = o.x - next.x,
      z = o.z - next.z;
    if (
      Math.abs(x) > 5 ||
      Math.abs(z) > 5 ||
      x * x + z * z >= (o.x - car.x) ** 2 + (o.z - car.z) ** 2
    )
      continue;
    if (
      Math.cos(next.angle - o.angle) < -0.8 &&
      Math.abs(x * dz - z * dx) > 0.9 &&
      Math.abs(x * Math.cos(o.angle) - z * Math.sin(o.angle)) > 0.9
    )
      continue;
    const c = Math.abs(Math.cos(next.angle - o.angle)),
      s = Math.abs(Math.sin(next.angle - o.angle));
    const a = half(car),
      b = half(o);
    if (
      Math.abs(x * dx + z * dz) > a + b * c + 0.43 * s + 0.08 ||
      Math.abs(x * dz - z * dx) > 0.44 + 0.44 * c + b * s
    )
      continue;
    const u = Math.sin(o.angle),
      v = Math.cos(o.angle);
    if (
      Math.abs(x * u + z * v) <= b + a * c + 0.43 * s + 0.08 &&
      Math.abs(x * v - z * u) <= 0.44 + 0.44 * c + a * s
    )
      return true;
  }
  return false;
}

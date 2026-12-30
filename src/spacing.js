// Centre-to-bumper distances in road units. Keep the same policy for each fleet.
export const half = (v) =>
  v.schoolBus ? 1.42 : v.mode === "Bus"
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
// Index the seven samples emitted by curved() once per immutable path.
// Distances along the lane keep priority stable while headings rotate.
const turnCache = new WeakMap();
function nearbyTurn(car) {
  const path = car.route?.points ?? car.detour ??
    (car.status === "Arriving" ? car.road?.arrival :
      car.status === "Leaving" ? car.road?.departure : null);
  if (!path || car.onRamp) return;
  let data = turnCache.get(path);
  if (!data) {
    const distances = [0], turns = [];
    for (let i = 1; i < path.length; i++) {
      const p = path[i], q = path[i - 1];
      distances.push(distances[i - 1] + Math.hypot(p.x - q.x, p.z - q.z));
    }
    for (let i = 0; i + 6 < path.length; i++) {
      const a = path[i], b = path[i + 3], c = path[i + 6];
      if (!a.slow || a.reverse || !b.slow || !c.slow) continue;
      const incoming = Math.atan2(b.x - a.x, b.z - a.z);
      const outgoing = Math.atan2(c.x - b.x, c.z - b.z);
      if (Math.cos(incoming - outgoing) < 0.94)
        turns.push({ x: b.x, z: b.z, at: distances[i + 3],
          angle: Math.atan2(c.x - a.x, c.z - a.z) });
      i += 6;
    }
    data = { distances, turns };
    turnCache.set(path, data);
  }
  const goal = path[car.index];
  const position = car.route?.points ? car.s : goal && !goal.reverse
    ? data.distances[car.index] - Math.hypot(goal.x - car.x, goal.z - car.z)
    : NaN;
  for (const turn of data.turns) {
    const gap = turn.at - position;
    if (gap > 8) break;
    if (gap >= -1.65) return { turn, gap };
  }
}

// At a narrow bend the closer vehicle clears the turn first.
// Resolve simultaneous arrivals by direction, independent of update order.
function yieldAtTurn(mine, other) {
  const theirs = nearbyTurn(other);
  if (!theirs) return false;
  const a = mine.turn, b = theirs.turn;
  if (Math.hypot(a.x - b.x, a.z - b.z) > 2.5 ||
      Math.cos(a.angle - b.angle) > -0.85) return false;
  return mine.gap > theirs.gap + 0.05 ||
    (Math.abs(mine.gap - theirs.gap) <= 0.05 && a.angle > b.angle);
}
export function laneGap(car, traffic, angle = car.angle) {
  const dx = Math.sin(angle),
    dz = Math.cos(angle),
    nose = half(car);
  const bend = nearbyTurn(car);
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
    // A returning turn can lie behind its own approach. Never yield to
    // a following vehicle on the same lane, even when their future bends meet.
    const ahead = x * dx + z * dz;
    const lateral = Math.abs(x * dz - z * dx);
    const alignment = Math.cos(other.angle - angle);
    if (ahead <= 0 && alignment > 0.65 && lateral < 0.96) continue;
    if (bend && bend.gap > 1.65 && yieldAtTurn(bend, other))
      limit = Math.min(limit, bend.gap - nose - 3.7);
    if (ahead <= 0 || lateral > 3) continue;
    // At the end of a diagonal slip lane, opposing headings can be only
    // 110 degrees apart. The tangent looks like a crossing even though the
    // lanes separate. Keep the actual next-footprint test in obstructed().
    const atFork = Boolean(car.onRamp) !== Boolean(other.onRamp);
    if (alignment < (atFork ? -0.35 : -0.65)) continue;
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

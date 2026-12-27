// The highway follows the northern edge of the first row.
export const size = 36;
export const tiles = Array.from({ length: 54 }, (_, id) => {
  const col = id % 9,
    row = Math.floor(id / 9),
    x = (col - 4) * size,
    z = (row - 1) * size;
  const tier = Math.max(0, Math.abs(col - 4) - 1) + Math.max(0, row - 2);
  const need = [0, 25, 100, 250, 500, 1000, 2000][tier];
  return {
    id,
    x,
    z,
    name: String.fromCharCode(65 + col) + (row + 1),
    need,
    price: tier ? 3000 + 1000 * tier + (row === 0 ? 1000 : 0) : 0,
  };
});
export function initLand(s) {
  if (!Array.isArray(s.tiles)) {
    const old = s.radius > 54 ? s.radius : 0;
    s.tiles = tiles
      .filter(
        (t) =>
          !t.need ||
          (old &&
            Math.hypot(
              Math.max(0, Math.abs(t.x) - 18),
              Math.max(0, Math.abs(t.z) - 18),
            ) < old),
      )
      .map((t) => t.id);
    if (old) s.legacyRadius = old;
  }
  for (const o of s.objects) if (o.highway && o.north) o.len = 360;
}
export function tileAt(x, z) {
  const col = Math.floor((x + 162) / size),
    row = Math.floor((z + 54) / size);
  if (col < 0 || col >= 9 || row < 0 || row >= 6) return null;
  return tiles[row * 9 + col];
}
export function owns(s, x, z) {
  const tile = tileAt(x, z);
  return tile
    ? s.tiles.includes(tile.id)
    : !!s.legacyRadius && Math.hypot(x, z) <= s.legacyRadius;
}
export function buy(s, ids) {
  const order = [...new Set(ids)].map((id) => tiles[id]);
  if (
    !order.length ||
    order.some((t) => !t || s.tiles.includes(t.id) || t.need > (s.peak || 0))
  )
    return false;
  const total = order.reduce((sum, t) => sum + t.price, 0);
  if (total > s.money) return false;
  s.money -= total;
  if (s.economy) s.economy.capital += total;
  s.tiles.push(...order.map((t) => t.id));
  return true;
}
export function borders(s) {
  const edges = [];
  for (const t of tiles)
    if (s.tiles.includes(t.id)) {
      for (const [dx, dz] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]) {
        const adj = tileAt(t.x + 36 * dx, t.z + 36 * dz);
        if (adj && s.tiles.includes(adj.id)) continue;
        for (let k = -18; k < 18; k++) {
          for (const u of [k, k + 1])
            edges.push([t.x + 18 * dx + u * dz, t.z + 18 * dz + u * dx]);
        }
      }
    }
  return edges;
}

// The highway follows the northern edge of the first row.
export const size = 36;
export const tiles = Array.from({ length: 121 }, (_, id) => {
  // Preserve IDs 0–76 from pre-expansion saves.
  const col = id < 54 ? id % 9 : id < 66 ? ((id - 54) % 2 ? 9 : -1) : ((id - 66) % 11) - 1,
    row =
      id < 54 ? Math.floor(id / 9) : id < 66 ? Math.floor((id - 54) / 2) : 6 + Math.floor((id - 66) / 11),
    x = (col - 4) * size,
    z = (row - 1) * size;
  const tier = Math.max(0, Math.abs(col - 4) - 1) + Math.max(0, row - 2);
  const need =
    id >= 54
      ? [4000, 7500, 12000, 20000, 35000][Math.min(4, Math.max(0, tier - 4))]
      : [0, 100, 500, 1500, 4000, 7500, 12000][tier];
  return {
    id,
    x,
    z,
    name: String.fromCharCode(col === -1 ? 75 : 65 + col) + (row + 1),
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
  for (const o of s.objects) if (o.highway && o.north) o.len = 432;
}
export function tileAt(x, z) {
  const col = Math.floor((x + 162) / size),
    row = Math.floor((z + 54) / size);
  if (col < -1 || col > 9 || row < 0 || row > 10) return null;
  if (row >= 6) return tiles[67 + col + (row - 6) * 11];
  if (col === -1 || col === 9) return tiles[54 + 2 * row + Number(col === 9)];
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

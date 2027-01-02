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
  return {
    id,
    x,
    z,
    name: String.fromCharCode(col === -1 ? 75 : 65 + col) + (row + 1),
    starter: tier === 0,
    price: tier ? 750 + 500 * tier + (row === 0 ? 250 : 0) : 0,
  };
});
export function initLand(s) {
  if (!Array.isArray(s.tiles)) {
    const old = s.radius > 54 ? s.radius : 0;
    s.tiles = tiles
      .filter(
        (t) =>
          t.starter ||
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
// A one-time expansion grant also applies to cities saved before this update.
export const grantsLeft = s => s.landGrants ?? 2;
// Only previously purchased plots extend the frontier, including grant purchases.
export function adjacent(s,t){
  return s.tiles.some(id=>{
    const a=tiles[id];
    return a && Math.abs(a.x-t.x)+Math.abs(a.z-t.z)===size;
  });
}
export function quoteLand(s, ids) {
  const order = [...new Set(ids)].map(id=>Number.isInteger(id) && tiles[id]);
  if (order.some(t=>!t || s.tiles.includes(t.id) || !adjacent(s,t))) return null;
  // Use free plots on the most expensive selections regardless of tap order.
  const grants = Math.min(grantsLeft(s), order.length);
  const total = order.sort((a,b)=>b.price-a.price).slice(grants)
    .reduce((sum,t)=>sum+t.price,0);
  return {order,grants,total};
}
export function buy(s, ids) {
  const quote = quoteLand(s,ids);
  if (!quote?.order.length || (quote.total && quote.total > s.money)) return false;
  s.money -= quote.total;
  if (s.economy) s.economy.capital += quote.total;
  s.landGrants = grantsLeft(s)-quote.grants;
  s.tiles.push(...quote.order.map(t=>t.id));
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

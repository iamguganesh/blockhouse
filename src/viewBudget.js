import * as T from "three";

// The river bends the grid, so derive bounds from actual vertices. Reuse one
// index buffer for the whole visible patch, including both detail levels.
export function terrainWindow(geometry, width, depth) {
  const tiles = [],
    p = geometry.attributes.position,
    stride = width + 1;
  const indices = geometry.index.setUsage(T.DynamicDrawUsage);
  const point = new T.Vector3();
  for (let z = 0; z < depth; z += 16)
    for (let x = 0; x < width; x += 16) {
      const box = new T.Box3(),
        right = Math.min(width, x + 16),
        bottom = Math.min(depth, z + 16);
      for (let i = z; i <= bottom; i++)
        for (let j = x; j <= right; j++)
          box.expandByPoint(point.fromBufferAttribute(p, i * stride + j));
      tiles.push({ box: box.expandByScalar(5), x, z, right, bottom });
    }
  return (view, low) => {
    const out = indices.array,
      step = low ? 2 : 1;
    let n = 0;
    for (const tile of tiles) {
      if (!view.intersectsBox(tile.box)) continue;
      for (let i = tile.z; i < tile.bottom; i += step)
        for (let j = tile.x; j < tile.right; j += step) {
          const a = i * stride + j,
            b = a + stride * step;
          out[n++] = a;
          out[n++] = b;
          out[n++] = a + step;
          out[n++] = b;
          out[n++] = b + step;
          out[n++] = a + step;
        }
    }
    geometry.setDrawRange(0, n);
    upload(indices, n);
  };
}
function upload(attr, n) {
  if (!n) return;
  attr.clearUpdateRanges();
  attr.addUpdateRange(0, n);
  attr.needsUpdate = true;
}

// Skip entire stands of trees before looking at individual plants.
export function indexPlants({ m, spots, source }) {
  const groups = new Map(),
    v = new T.Vector3(),
    sphere = new T.Sphere(v, 7);
  const tints = m.instanceColor?.array.slice();
  for (let i = 0; i < spots.length; i++) {
    const [x, z] = spots[i],
      key = Math.floor(x / 12) * 1024 + Math.floor(z / 12);
    if (!groups.has(key)) groups.set(key, { box: new T.Box3(), ids: [] });
    const g = groups.get(key);
    g.ids.push(i);
    g.box.expandByPoint(v.fromArray(source, i * 16 + 12));
  }
  for (const g of groups.values()) g.box.expandByScalar(7);
  return (view, cleared, thin, blocked) => {
    let count = 0;
    const out = m.instanceMatrix.array;
    for (const g of groups.values()) {
      if (!view.intersectsBox(g.box)) continue;
      for (const i of g.ids) {
        const spot = spots[i];
        if (
          cleared.has(spot[3] || spot) ||
          (thin && m.userData.groundCover && i % 2)
        )
          continue;
        v.fromArray(source, i * 16 + 12);
        if (
          !view.intersectsSphere(sphere) ||
          (m.userData.groundCover && blocked(v))
        )
          continue;
        out.set(source.subarray(i * 16, i * 16 + 16), count * 16);
        if (tints)
          m.instanceColor.array.set(
            tints.subarray(i * 3, i * 3 + 3),
            count * 3,
          );
        count++;
      }
    }
    m.count = count;
    m.visible = count > 0;
    upload(m.instanceMatrix, count * 16);
    if (tints) upload(m.instanceColor, count * 3);
  };
}

// Keep the model key independent of resident histories, visitors and budgets.
export function modelKey(o, profile, exits) {
  return JSON.stringify([
    o.type,
    o.type === "lamp" && o.cond === 0,
    o.x,
    o.z,
    o.a,
    o.len,
    o.lotW,
    o.lotD,
    !!o.roadId,
    o.style, o.terrace, o.architecture,
    o.shopStyle,
    o.special,
    o.level,
    o.rich,
    o.roomsPerFloor,
    o.floors,
    o.units?.map((u) => u.quality),
    o.wide,
    o.surface,
    o.highway,
    o.toll?.offset,
    o.toll?.rate,
    o.generator,
    o.regional,
    o.unlock,
    o.wall,
    profile,
    exits,
  ]);
}
export function retainModels(world, objects, makeRoot) {
  const previous = new Map(
    world.children.map((root) => [root.userData.owner, root]),
  );
  world.clear();
  for (const o of objects) {
    const old = previous.get(o);
    const root = makeRoot(o, old);
    if (root === old) previous.delete(o);
    root.userData.owner = o;
    world.add(root);
  }
  for (const root of previous.values())
    root.traverse((m) => {
      if (m.userData.own) m.geometry.dispose();
      if (m.isInstancedMesh) m.dispose();
    });
}

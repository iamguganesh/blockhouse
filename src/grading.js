import * as T from "three";
import { box2, height } from "./config.js";

// Land rows follow the river. Interpolate the actual terrain attributes so
// the grass pattern and the seasonal tint stay continuous across property lines.
function sampleLand(terrain, x, z, color, uv) {
  if (!terrain) {
    color.setHex(0x87af76);
    uv.push((x + 224) / 448, 1 - (z + 122) / 496);
    return;
  }
  const { position, color: paint, uv: map } = terrain.attributes;
  const { widthSegments: n, heightSegments: m } = terrain.parameters;
  const stride = n + 1;
  const u = T.MathUtils.clamp(
    ((x - position.getX(0)) / (position.getX(n) - position.getX(0))) * n,
    0,
    n,
  );
  const col = Math.min(Math.floor(u), n - 1),
    fx = u - col;
  const rowZ = (row) => {
    const i = row * stride + col;
    return position.getZ(i) * (1 - fx) + position.getZ(i + 1) * fx;
  };
  let lo = 0,
    hi = m;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (rowZ(mid) <= z) lo = mid;
    else hi = mid;
  }
  const fz = T.MathUtils.clamp((z - rowZ(lo)) / (rowZ(hi) - rowZ(lo)), 0, 1);
  const base = lo * stride + col;
  const blend = (attr, k) => {
    const at = (i) => attr.array[i * attr.itemSize + k];
    return (
      (at(base) * (1 - fx) + at(base + 1) * fx) * (1 - fz) +
      (at(base + stride) * (1 - fx) + at(base + stride + 1) * fx) * fz
    );
  };
  color.setRGB(blend(paint, 0), blend(paint, 1), blend(paint, 2));
  uv.push(blend(map, 0), blend(map, 1));
}

// One metre garden tiles with half-metre runs down to the terrain.
// Neighbouring yards share edge vertices instead of draining into a trench.
function lawnTiles(o, w, d, top, terrain, edges, xyz, colors, uv, indices) {
  const c = Math.cos(o.a),
    s = Math.sin(o.a),
    color = new T.Color();
  function axis(size, zoned) {
    const half = size / 2,
      margin = zoned ? (size % 2 === 1 ? 0.5 : 0.1) : 0.095;
    const n = Math.ceil(size);
    return [
      -half - margin,
      ...Array.from({ length: n + 1 }, (_, i) => (size * i) / n - half),
      half + margin,
    ];
  }
  const xs = axis(w, o.lotW),
    zs = axis(d, o.lotD),
    grid = [];
  for (let j = 0; j < zs.length; j++)
    for (let i = 0; i < xs.length; i++) {
      const x = o.x + xs[i] * c + zs[j] * s,
        z = o.z - xs[i] * s + zs[j] * c;
      const side = i === 0 || i === xs.length - 1,
        end = j === 0 || j === zs.length - 1;
      const edge = side || end;
      let id = xyz.length / 3;
      const key =
        edge && side !== end
          ? Math.round(x * 1000) + ":" + Math.round(z * 1000)
          : null;
      const other = key && edges.get(key);
      if (other) {
        id = other.id;
        xyz[id * 3 + 1] = Math.max(xyz[id * 3 + 1], (top + other.top) / 2);
      } else {
        if (key) edges.set(key, { id, top });
        xyz.push(x, edge ? height(x, z) - 0.025 : top, z);
        sampleLand(terrain, x, z, color, uv);
        colors.push(color.r, color.g, color.b);
      }
      if (i && j) {
        const a = grid.length - xs.length - 1;
        indices.push(
          grid[a],
          grid.at(-1),
          grid[a + 1],
          grid.at(-1),
          id,
          grid[a + 1],
        );
      }
      grid.push(id);
    }
}

// Tie the edges of level pads to the original terrain. The narrow verge
// uses at most half of the gap between adjacent zoned footprints.
export function gradeLots(scene, grass, terrain) {
  const mesh = new T.Mesh(
    new T.BufferGeometry(),
    new T.MeshStandardMaterial({
      vertexColors: true,
      map: grass,
      side: T.DoubleSide,
      roughness: 1,
    }),
  );
  mesh.receiveShadow = true;
  mesh.name = "Landscaped verges";
  scene.add(mesh);
  let previous = [],
    revision;
  let spans=[], source;
  // The lots share seam vertices. Cull only their index ranges, so a pan
  // never rebuilds the lawn geometry or changes the height of a shared edge.
  function grade(roots) {
    const lots = roots.filter((root) =>
      ["flat", "company", "factory", "store", "farm", "sewer"].includes(
        root.userData.owner.type,
      ),
    );
    const version = terrain?.attributes.color.version;
    if (
      revision === version &&
      lots.length === previous.length &&
      lots.every((root, i) => root === previous[i])
    )
      return;
    previous = lots;
    revision = version;
    const edges = new Map();
    const xyz = [],
      colors = [],
      uv = [],
      indices = [];
    const color = new T.Color(),
      lawn = new T.Color(0x87af76);
    spans=[];
    for (const root of lots) {
      spans.push({root,start:indices.length});
      const o = root.userData.owner,
        { w, d } = box2(o);
      const c = Math.cos(o.a),
        s = Math.sin(o.a);
      const house = o.type === "flat",
        pad = root.children[0].position.y;
      if (house && !o.roomsPerFloor) {
        const top =
          pad + (w < 2 ? 0.032 : d >= 5 && o.lotW >= 3 ? 0.04 : 0.015);
        lawnTiles(o, w, d, top, terrain, edges, xyz, colors, uv, indices);
        continue;
      }
      const top = pad + (house || o.lotW ? 0.038 : 0);
      const rim = house ? 0x829859 : o.type === "farm" ? 0x977b52 : 0x938c7e;
      const dx = o.lotW && w % 2 === 1 ? 0.49 : 0.095;
      const dz = o.lotD && d % 2 === 1 ? 0.49 : 0.095;
      for (let edge = 0; edge < 4; edge++) {
        const n = Math.ceil((edge % 2 ? d : w) * 1.5);
        for (let i = 0; i <= n; i++) {
          const t = (2 * i) / n - 1;
          const u = [t, 1, -t, -1][edge],
            v = [-1, t, 1, -t][edge];
          const bx = u * (w / 2 + dx),
            bz = v * (d / 2 + dz);
          const bottom =
            height(o.x + bx * c + bz * s, o.z - bx * s + bz * c) - 0.025;
          for (const fraction of [0, 0.42, 1]) {
            const x = u * (w / 2 + dx * fraction),
              z = v * (d / 2 + dz * fraction);
            const X = o.x + x * c + z * s,
              Z = o.z - x * s + z * c;
            xyz.push(X, top + (bottom - top) * fraction, Z);
            uv.push((X + 224) / 448, 1 - (Z + 122) / 496);
            color.setHex(rim).lerp(lawn, fraction);
            colors.push(color.r, color.g, color.b);
          }
          if (i)
            for (const j of [0, 1]) {
              const a = xyz.length / 3 - 6 + j;
              indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
            }
        }
      }
    }
    mesh.geometry.dispose();
    const g = (mesh.geometry = new T.BufferGeometry());
    mesh.visible = xyz.length > 0;
    g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.index.setUsage(T.DynamicDrawUsage);
    source=g.index.array.slice();
    for(let i=0;i<spans.length;i++) spans[i].end=spans[i+1]?.start ?? source.length;
  }
  grade.select=()=>{
    if(!source) return;
    const g=mesh.geometry;
    let count=0;
    for(const {root,start,end} of spans) {
      if(!root.visible && !root.userData.overview) continue;
      g.index.array.set(source.subarray(start,end),count);
      count+=end-start;
    }
    mesh.visible=count>0;
    g.setDrawRange(0,count);
    if(count){
      g.index.clearUpdateRanges();
      g.index.addUpdateRange(0,count);
      g.index.needsUpdate=true;
    }
  };
  return grade;
}

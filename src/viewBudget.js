import { landmark } from "./landmarks.js";
import * as T from "three";

// The river bends the grid, so derive bounds from actual vertices. Reuse one
// index buffer for the whole visible patch, at all detail levels.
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
  return (view, low, aerial=false) => {
    const out = indices.array,
      step = aerial && width%4===0 && depth%4===0 ? 4 : low ? 2 : 1;
    let n = 0;
    for (const tile of tiles) {
      if (!view.intersectsBox(tile.box)) continue;
      // Preserve every second row along the curved river banks.
      const rowStep = Math.min(step, 2);
      for (let i = tile.z; i < tile.bottom; i += rowStep)
        for (let j = tile.x; j < tile.right; j += step) {
          const a = i * stride + j,
            b = a + stride * rowStep;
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
    o.controlled, o.wide, o.flyover, o.pierAt, o.pierAngle, o.median,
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

// Detailed roots stay available for selection. At street-map scale, draw
// occupied lots in a single instanced pass with their actual height and yaw.
export function cityWindow(scene, dimensions) {
  const bounds=new WeakMap(), geometry=new T.BoxGeometry();
  const paint=new T.MeshLambertMaterial(), matrix=new T.Matrix4(), tint=new T.Color();
  const scale=new T.Vector3(), extent=new T.Box3();
  let blocks, count, overview=false;
  function part(o,x,y,z,w,h,d,color) {
    matrix.makeRotationY(o.a||0).scale(scale.set(w,h,d)).setPosition(x,y,z);
    blocks.setMatrixAt(count,matrix);
    blocks.setColorAt(count++,tint.setHex(color));
  }
  function simplify(root,o,box,distant) {
    const {w,d}=dimensions(o);
    const y=root.children[0]?.position.y || 0, h=Math.max(.6,box.max.y-y);
    const tower=o.roomsPerFloor || o.type==="company";
    const wall=o.type==="factory"?0x966950:o.type==="company"?0x526c77:
      o.type==="store"?0xb48a69:[0xcdb89e,0xb9b8a8,0xb68062][(o.style||0)%3];
    const x=o.x,z=o.z,W=w*(tower ? .8 : .76),D=d*(tower ? .8 : .74);
    if(distant && !tower){
      // Muted roofs recede behind the taller skyline at map scale.
      part(o,x,y+h*.42,z,W,h*.84,D,0xb4b6a4);
      part(o,x,y+h*.89,z,W,h*.1,D,o.units?0x948980:0x99a09b);
      return;
    }
    part(o,x,y-.21,z,w,.54,d,0x929686);
    const style=tower && landmark(o);
    if(style==="Harbour spire"){
      for(const [lo,hi,width,c] of [[0,.11,1,0x354c57],[.11,.54,.85,0x426f7e],
          [.54,.56,.86,0xc9ad78],[.56,.71,.69,0x53808e],[.71,.73,.71,0xc9ad78],
          [.73,.86,.53,0x6997a1],[.86,.9,.32,0xad996d],[.9,1,.04,0xc4caca]])
        part(o,x,y+h*(lo+hi)/2,z,w*width,h*(hi-lo),d*width,c);
      return;
    }
    if(style==="Pool terraces"){
      part(o,x,y+h*.45,z,W,h*.9,D,0x4b676e);
      for(let i=1;i<=5;i++) part(o,x,y+h*i*.18,z,w*.97,h*.037,d*.97,0xe3dcca);
      part(o,x,y+h*.93,z,W*.89,h*.035,D*.87,0x339ca2);
      part(o,x-W*.22*Math.cos(o.a||0),y+h*.975,z+W*.22*Math.sin(o.a||0),W*.39,h*.05,D*.85,0xb78c65);
      return;
    }
    part(o,x,y+h*.43,z,W,h*.86,D,wall);
    part(o,x,y+h*.91,z,W*1.04,h*.11,D*1.04,o.units && !tower?0x624c43:0xadb4af);
    if(tower){
      part(o,x,y+h*.97,z,W*.49,h*.06,D*.48,0x637072);
      for(let i=1;i<6;i++) part(o,x,y+h*i*.14,z,W+.04,h*.034,D+.04,0x344854);
    }
  }
  return (roots,view,pixels,film=false,margin=5)=>{
    // Hysteresis keeps a small pinch or a quality adjustment from flickering.
    overview=!film && pixels<(overview?11:9);
    count=0;
    if(overview && (!blocks || blocks.instanceMatrix.count<roots.length*9)){
      if(blocks){scene.remove(blocks);blocks.dispose();}
      blocks=new T.InstancedMesh(geometry,paint,Math.max(90,roots.length*12));
      blocks.frustumCulled=false;
      blocks.castShadow=blocks.receiveShadow=true;
      blocks.name="District silhouettes";
      scene.add(blocks);
    }
    for(const root of roots){
      const o=root.userData.owner;
      let box=bounds.get(root);
      if(!box){
        box=new T.Box3().setFromObject(root);
        bounds.set(root,box);
        // The renderer recursively updates invisible subtrees by default.
        const update=root.updateMatrixWorld;
        root.updateMatrixWorld=function(force){
          if(this.visible) update.call(this,force);
        };
      }
      const visible=film || view.intersectsBox(extent.copy(box).expandByScalar(margin));
      const proxy=visible && overview && !!(o.units || ["company","factory","store"].includes(o.type));
      root.userData.overview=proxy;
      root.visible=visible && !proxy && !(overview && pixels<7 &&
        ["lamp","bench","tree","maple","blossom","ginkgo","lavender","hedge","bin","fence"].includes(o.type));
      if(proxy) simplify(root,o,box,pixels<7);
    }
    if(blocks){
      blocks.count=count;
      blocks.visible=count>0;
      upload(blocks.instanceMatrix,count*16);
      if(count) upload(blocks.instanceColor,count*3);
    }
    return count;
  };
}

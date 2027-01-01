import { houseBase } from "./houseBase.js";
import * as T from "three";
import { box2, height } from "./config.js";
import { estatePlan } from "./estates.js";
import { tileAt } from "./land.js";
import { bankDistance } from "./river.js";

export const finishes = {
  Stone: [0x92928b,0xb3aea0,0xa5a399,0x888981],
  Brick: [0x9c5038,0xba6947,0xc78059,0xa05c44],
  Concrete: [0xc9c7bc,0xd3d1c6,0xc2c1b7,0xcacac0],
  Sandstone: [0xd7ae76,0xe2c493,0xca9f68,0xdfbb87],
  Slate: [0x4e6678,0x627a89,0x516977,0x718491],
  Ivory: [0xede5ce,0xf6efd9,0xe6decb,0xf1ebda],
  Sage: [0x829585,0x9aa995,0x768a7a,0x8f9f88],
  Rose: [0xb47670,0xc58a7b,0xb07368,0xd5a094],
  Charcoal: [0x383b40,0x44474a,0x303438,0x3e4246],
};
export const tilePrice=10;
function relative(o,p) {
  const c=Math.cos(o.a), s=Math.sin(o.a);
  return [(p.x-o.x)*c-(p.z-o.z)*s,(p.x-o.x)*s+(p.z-o.z)*c];
}
function point(o,u,v) {
  const c=Math.cos(o.a), s=Math.sin(o.a);
  return {x:o.x+u*c+v*s,z:o.z-u*s+v*c,a:o.a};
}
export function tileAtPoint(list,p) {
  return list.find(o=>{
    const q=relative(o,p);
    return q.every(d=>Math.abs(d)<=0.50001) && pieces(o).some(poly=>
      poly.every((a,i)=>side(a,poly[(i+1)%poly.length],q)>=-1e-7));
  });
}
export function snapPaver(state,p,angle) {
  let best={x:p.x,z:p.z,a:angle}, distance=Infinity;
  for(const o of state.pavers||[]) {
    const [x,z]=relative(o,p);
    const d=Math.hypot(x,z);
    if(d<distance && d<1.95) {
      best=point(o,Math.round(x),Math.round(z));
      distance=d;
    }
  }
  if(distance<Infinity) return best;
  for(const r of state.objects) {
    if(r.type!=="road" || r.highway) continue;
    const [x,z]=relative(r,p), edge=box2(r).d/2+0.5;
    const d=Math.abs(Math.abs(z)-edge);
    if(Math.abs(x)>r.len/2 || d>0.85 || d>=distance) continue;
    distance=d;
    best=point(r,Math.floor(x+r.len/2)+0.5-r.len/2, z<0?-edge:edge);
  }
  return best;
}

export function paverArea(start,end) {
  const [u,v]=relative(start,end).map(Math.round);
  if((Math.abs(u)+1)*(Math.abs(v)+1)>256) return [];
  const area=[];
  for(let i=0;i<=Math.abs(u);i++)
    for(let j=0;j<=Math.abs(v);j++)
      area.push(point(start,i*Math.sign(u),j*Math.sign(v)));
  return area;
}
const rectangle=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const unit=rectangle(0,0,1,1);
const side=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
const area=poly=>poly.reduce((sum,[x,z],i)=>{
  const [u,v]=poly[(i+1)%poly.length];
  return sum+(x*v-z*u)/2;
},0);
const pieces=p=>p.cuts||[unit];
const size=p=>pieces(p).reduce((sum,poly)=>sum+area(poly),0);
export const pavingCost=list=>Math.ceil(list.reduce((sum,p)=>sum+size(p),0)*tilePrice-1e-7)||0;

// Clip in the tile's local frame so even angled remnants keep the original
// grout pattern. Each half-plane leaves a convex piece for the next cut.
function clip(poly,a,b,sign=1) {
  const out=[];
  let prev=poly.at(-1);
  for(const q of poly) {
    const d=sign*side(a,b,prev), e=sign*side(a,b,q);
    if((d>=0)!==(e>=0)) {
      const t=d/(d-e);
      out.push([prev[0]+t*(q[0]-prev[0]),prev[1]+t*(q[1]-prev[1])]);
    }
    if(e>=0) out.push(q);
    prev=q;
  }
  return out;
}
function subtract(poly,mask,kept) {
  const outside=[];
  let inside=poly;
  for(let i=0;i<mask.length;i++) {
    const a=mask[i],b=mask[(i+1)%mask.length];
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9) continue;
    const piece=clip(inside,a,b,-1);
    if(area(piece)>1e-8) outside.push(piece);
    inside=clip(inside,a,b);
    if(area(inside)<1e-8) return [poly];
  }
  kept?.push(inside);
  return outside;
}
function shell(o) {
  const {w,d}=box2(o);
  // Match the inset shop foundation and the shell within a graded yard.
  if(o.type==="store") return rectangle(0,-0.38*d/3.9,4.67*w/5,2.82*d/3.9);
  if(["company","factory"].includes(o.type) && o.lotW>=5 && o.lotD>=5) {
    const {x,z,span,depth}=estatePlan(o);
    return rectangle(x,z,span,depth);
  }

  return rectangle(0,0,w,d);
}
export function privateLotAt(state,p) {
  return state.objects.some(o=>{
    if(!o.deed) return false;
    const {w,d}=box2(o),[x,z]=relative(o,p);
    return Math.abs(x)<w/2 && Math.abs(z)<d/2;
  });
}

// A tile laid before a sale can straddle the property line. Keep the part
// inside the deed, including any existing cuts, when removing the public part.
function splitAtDeeds(tile,homes) {
  const kept=[];
  let editable=pieces(tile);
  for(const home of homes){
    const {w,d}=box2(home);
    if(Math.hypot(home.x-tile.x,home.z-tile.z)>Math.hypot(w,d)/2+.71) continue;
    const mask=rectangle(0,0,w,d).map(([x,z])=>relative(tile,point(home,x,z)));
    editable=editable.flatMap(poly=>subtract(poly,mask,kept));
    if(!editable.length) return {locked:tile};
  }
  if(!kept.length) return {open:tile};
  return {locked:{...tile,cuts:kept},open:{...tile,cuts:editable}};
}

export function removePavers(state,selected) {
  const homes=state.objects.filter(o=>o.deed);
  const remaining=[];
  for(const tile of state.pavers||[]){
    if(!selected.has(tile)) remaining.push(tile);
    else {
      const {locked}=splitAtDeeds(tile,homes);
      if(locked) remaining.push(locked);
    }
  }
  return remaining;
}

export function fitPaver(state,p,ramps=[]) {
  return clipPaver(state,p,ramps,false);
}
function clipPaver(state,p,ramps,existing) {
  for(const [x,z] of unit) {
    const q=point(p,x,z);
    if(!tileAt(q.x,q.z) || bankDistance(q.x,q.z)<0.6) return null;
  }
  if(ramps.some(path=>path.some(q=>q.lift<1 && Math.hypot(q.x-p.x,q.z-p.z)<1.15))) return null;
  let result=pieces(p);
  function remove(o,mask) {
    const local=mask.map(([x,z])=>relative(p,point(o,x,z)));
    result=result.flatMap(poly=>subtract(poly,local));
  }
  for(const o of state.objects) {
    if(["tree","lamp","bench","bin","fence"].includes(o.type)) continue;
    const {w,d}=box2(o);
    if(Math.hypot(o.x-p.x,o.z-p.z)>Math.hypot(w,d)/2+0.71) continue;
    if(o.type==="flat" && (existing || !o.deed)) {
      for(const bounds of houseBase(o)) remove(o,rectangle(...bounds));
    } else remove(o,shell(o));
    if(!result.length) return null;
  }
  for(const o of state.pavers||[]) {
    if(Math.abs(o.x-p.x)>1.415 || Math.abs(o.z-p.z)>1.415) continue;
    for(const mask of pieces(o)) remove(o,mask);
    if(!result.length) return null;
  }
  const trimmed={...p,cuts:result};
  const remaining=size(trimmed);
  if(remaining<0.002) return null;
  return remaining>0.9999999 ? p : trimmed;
}
export function canPave(state,p,ramps=[]) {
  const fitted=fitPaver(state,p,ramps);
  return !!fitted && size(fitted)>=size(p)-1e-7;
}
// Use the graded lawn elevation inside residential lots. The paving stays
// separate from buildings, utility demand, routes and zoning reservations.
export function pavingLayer(scene) {
  const box=new T.BoxGeometry(), material=new T.MeshLambertMaterial();
  const dummy=new T.Object3D(), color=new T.Color();
  const cutMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  let mesh, offcuts;
  // Keep visible cutouts linked to their saved tile. A brush sample only
  // needs nearby pieces, even when the city has thousands of tiles.
  const cells=new Map(), originals=new Map();
  const key=(x,z)=>Math.floor(x/2)+","+Math.floor(z/2);
  function nearby(p) {
    const list=[];
    for(let x=-2;x<=2;x+=2) for(let z=-2;z<=2;z+=2){
      const bucket=cells.get(key(p.x+x,p.z+z));
      if(bucket) list.push(...bucket);
    }
    return list;
  }
  let city;
  render.tileAt=p=>{
    const tile=originals.get(tileAtPoint(nearby(p),p));
    return tile && !privateLotAt(city,p) ? tile : undefined;
  };
  function render(state,preview=[],erase=false){
    // Recheck older saves and paving laid before a house was built.
    // Keep the original tiles intact in case the home is later moved.
    city=state;
    const residential={objects:state.objects.filter(o=>o.type==="flat")};
    cells.clear(); originals.clear();
    const protectedHomes=erase ? residential.objects.filter(o=>o.deed) : [];
    const marked=new Set(preview);
    const pending=new Set(), tiles=[];
    for(const original of state.pavers||[]) {
      const visible=clipPaver(residential,original,[],true);
      if(!visible) continue;
      if(erase && marked.has(original)){
        const {locked,open}=splitAtDeeds(visible,protectedHomes);
        if(locked) tiles.push(locked);
        if(!open) continue;
        tiles.push(open);
        originals.set(open,original);
        pending.add(open);
      } else {
        tiles.push(visible);
        originals.set(visible,original);
      }
    }
    if(!erase) for(const q of preview) {
      tiles.push(q);
      pending.add(q);
    }
    if(mesh) {scene.remove(mesh);mesh.dispose();mesh=null;}
    if(offcuts) {scene.remove(offcuts);offcuts.geometry.dispose();offcuts=null;}
    if(!tiles.length) return;
    const positions=[],colors=[];
    mesh=new T.InstancedMesh(box,material,tiles.length*11);
    mesh.name="Paving tiles";
    mesh.receiveShadow=true;
    scene.add(mesh);
    const homes=state.objects.filter(o=>["flat","store","company","factory"].includes(o.type));

    const elevations=new Map();
    for(const q of tiles){
      const cell=key(q.x,q.z);
      if(!cells.has(cell)) cells.set(cell,[]);
      cells.get(cell).push(q);
    }
    for(const q of tiles) {
      let top=height(q.x,q.z)+0.095;
      const home=tileAtLot(homes,q);
      if(home) {
        const {w,d}=box2(home);
        for(const x of [-w/2,w/2,0]) for(const z of [-d/2,d/2,0]){
          const p=point(home,x,z);
          top=Math.max(top,height(p.x,p.z)+0.078);
        }
      }
      elevations.set(q,top);
    }
    let n=0;
    for(const q of tiles) {
      const top=elevations.get(q);
      // Join a raised foundation to the existing pavement at its actual
      // edge, so a narrow cut does not leave a vertical step at the join.
      const neighbours=q.cuts ? nearby(q).filter(t=>!t.cuts &&
        Math.abs(t.x-q.x)<1.42 && Math.abs(t.z-q.z)<1.42) : [];
      const levels=new Map();
      function surface(p) {
        if(!neighbours.length) return top;
        const key=p.x+":"+p.z;
        if(levels.has(key)) return levels.get(key);
        let y=top,nearest=0.48;
        for(const t of neighbours) {
          const [x,z]=relative(t,p);
          const gap=Math.hypot(Math.max(0,Math.abs(x)-0.5),Math.max(0,Math.abs(z)-0.5));
          if(gap<nearest) {
            nearest=gap;
            y=T.MathUtils.lerp(elevations.get(t),top,gap/0.48);
          }
        }
        levels.set(key,y);
        return y;
      }
      const deck=(x,z,w,d,up,paint)=>{
        if(q.cuts) {
          const bounds=rectangle(x,z,w,d);
          color.setHex(paint);
          const y=up<0?0:0.0305;
          const vertex=([u,v],level=y)=>{
            const p=point(q,u,v);
            positions.push(p.x,surface(p)+level,p.z);
            colors.push(color.r,color.g,color.b);
          };
          for(const cut of q.cuts) {
            let poly=cut;
            for(let i=0;i<4;i++) poly=clip(poly,bounds[i],bounds[(i+1)%4]);
            for(let i=2;i<poly.length;i++){
              vertex(poly[0]); vertex(poly[i]); vertex(poly[i-1]);
            }
            for(let i=0;i<poly.length;i++){
              const a=poly[i],b=poly[(i+1)%poly.length],base=up<0?-0.21:0;
              vertex(a);vertex(b);vertex(a,base);
              vertex(b);vertex(b,base);vertex(a,base);
            }
          }
          return;
        }
        const p=point(q,x,z);
        dummy.position.set(p.x,top+up,p.z);
        dummy.rotation.y=q.a;
        dummy.scale.set(w,up<0?0.21:0.035,d);
        dummy.updateMatrix();
        mesh.setMatrixAt(n,dummy.matrix);
        mesh.setColorAt(n++,color.setHex(paint));
      };
      const active=pending.has(q), palette=finishes[q.finish];
      const line=active?(erase?0xe33632:0x13dfb0):0x585853;
      deck(0,0,1,1,-0.105,line);
      const rows=["Brick","Rose"].includes(q.finish)?4:
        ["Stone","Sandstone","Slate","Sage"].includes(q.finish)?2:1;
      const pad=active?0.12:0.034;
      for(let i=0;i<rows;i++){
        // Half bricks on alternating rows make a continuous running bond.
        const joints=rows===1?[0,1]:rows===4 && i%2?[0,0.25,0.75,1]:[0,0.5,1];
        for(let j=1;j<joints.length;j++) {
          const index=Math.abs(Math.floor(q.x*17+q.z*31+i*3+j))%4;
          deck((joints[j-1]+joints[j]-1)/2,(i+0.5)/rows-0.5,joints[j]-joints[j-1]-pad,1/rows-pad,
            0.013,active&&erase?0xcc5444:palette[index]);
        }
      }
    }
    mesh.count=n;
    if(positions.length) {
      const geometry=new T.BufferGeometry();
      geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      geometry.computeVertexNormals();
      offcuts=new T.Mesh(geometry,cutMaterial);
      offcuts.name="Cut paving";
      offcuts.receiveShadow=true;
      scene.add(offcuts);
    }
  }
  render.pick=ray=>ray.intersectObjects([mesh,offcuts].filter(Boolean),false)[0]?.point;
  return render;
}
function tileAtLot(homes,q) {
  return homes.find(o=>{
    const [x,z]=relative(o,q),{w,d}=box2(o);
    return Math.abs(x)<=w/2+0.5 && Math.abs(z)<=d/2+0.5;
  });
}

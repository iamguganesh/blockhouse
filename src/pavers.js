import * as T from "three";
import { box2, height } from "./config.js";
import { footprintsOverlap } from "./frontage.js";
import { owns } from "./land.js";
import { bankDistance } from "./river.js";

export const finishes = {
  Stone: [0x92928b,0xb3aea0,0xa5a399,0x888981],
  Brick: [0x9c5038,0xba6947,0xc78059,0xa05c44],
  Concrete: [0xc9c7bc,0xd3d1c6,0xc2c1b7,0xcacac0],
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
  return list.find(o=>relative(o,p).every(d=>Math.abs(d)<=0.50001));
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
const square=p=>({...p,lotW:1,lotD:1});
export function canPave(state,p,ramps=[]) {
  for(const x of [-0.5,0.5]) for(const z of [-0.5,0.5]) {
    const q=point(p,x,z);
    if(!owns(state,q.x,q.z) || bankDistance(q.x,q.z)<0.6) return false;
  }
  const tile=square(p);
  if(ramps.some(path=>path.some(q=>q.lift<1 && Math.hypot(q.x-p.x,q.z-p.z)<1.15))) return false;
  // Ground finishes may run under garden furniture or into private yards.
  return !state.objects.some(o=>!["flat","tree","lamp","bench","bin","fence"].includes(o.type) &&
    footprintsOverlap(o,tile)) &&
    !(state.pavers||[]).some(o=>footprintsOverlap(square(o),tile));
}

// Use the graded lawn elevation inside residential lots. The paving stays
// separate from buildings, utility demand, routes and zoning reservations.
export function pavingLayer(scene) {
  const box=new T.BoxGeometry(), material=new T.MeshLambertMaterial();
  const dummy=new T.Object3D(), color=new T.Color();
  let mesh;
  return (state,preview=[],erase=false)=>{
    const placed=state.pavers||[];
    const tiles=erase?placed:placed.concat(preview);
    if(mesh) {scene.remove(mesh);mesh.dispose();mesh=null;}
    if(!tiles.length) return;
    mesh=new T.InstancedMesh(box,material,tiles.length*11);
    mesh.name="Paving tiles";
    mesh.receiveShadow=true;
    scene.add(mesh);
    const homes=state.objects.filter(o=>o.type==="flat");
    const pending=new Set(preview);
    let n=0;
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
      const deck=(x,z,w,d,up,paint)=>{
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
      const rows=q.finish==="Brick"?4:q.finish==="Stone"?2:1;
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
  };
}
function tileAtLot(homes,q) {
  return homes.find(o=>{
    const [x,z]=relative(o,q),{w,d}=box2(o);
    return Math.abs(x)<=w/2 && Math.abs(z)<=d/2;
  });
}

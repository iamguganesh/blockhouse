import { bankDistance } from "./river.js";
import * as T from "three";
import { box2, height } from "./config.js";
import { sections, roadProfiles } from "./roadmesh.js";

export const patterns = ["Both Sides Parallel", "Both Sides Staggered", "Single Side"];
const key = (r, sign) => [r.x + sign*r.len/2*Math.cos(r.a),
  r.z - sign*r.len/2*Math.sin(r.a)].map(x => Math.round(x*1000)).join(":");

// Follow degree-two joins (including reversed segments), measuring the very
// same sampled pavement centerline that is rendered through a bend.
export function streetlights(objects, pattern = patterns[1], profiles = roadProfiles(objects), spacing=20) {
  const roads = objects.filter(r => r.type==="road" && !r.highway && !r.controlled && !r.tunnel && r.cond!==0);
  const carriageways=roads.concat(objects.filter(o=>o.controlled));
  const nodes = new Map(), visited = new Set(), result = [];
  for (const r of roads) for (const sign of [-1,1]) {
    const id = key(r,sign);
    if (!nodes.has(id)) nodes.set(id,[]);
    nodes.get(id).push({r,sign});
  }
  // A feeder runs to the motorway centreline. Its first few metres are
  // occupied by through lanes and two ramp mouths, not usable sidewalk.
  const highway = objects.find(o=>o.highway);
  const mouths = highway ? roads.flatMap(r=>{
    const dz = Math.sin(r.a);
    if (Math.abs(dz)<0.001) return [];
    const t=(r.z-highway.z)/dz;
    return Math.abs(t)<=r.len/2+0.1 ? [r.x+t*Math.cos(r.a)] : [];
  }) : [];
  const manual = objects.filter(o => o.type==="lamp");
  function trace({r,sign}) {
    const spans = [];
    let length = 0;
    while (!visited.has(r)) {
      visited.add(r);
      const c = Math.cos(r.a), s = Math.sin(r.a);
      const rows = sections(r,profiles.get(r));
      if (sign===1) rows.reverse();
      let last;
      for (const [x,z] of rows) {
        const point = {x:r.x+x*c+z*s,z:r.z-x*s+z*c};
        if (last) {
          const dx=point.x-last.x, dz=point.z-last.z;
          const size=Math.hypot(dx,dz);
          if (size>1e-6) {
            spans.push({r,last,at:length,size,dx:dx/size,dz:dz/size});
            length+=size;
          }
        }
        last=point;
      }
      const ends=nodes.get(key(r,-sign));
      if (ends.length!==2) break;
      const next=ends.find(e=>e.r!==r);
      if (!next) break;
      ({r,sign}=next);
    }
    if (length<4) return;
    const count=Math.max(1,Math.round(length/spacing)), pitch=length/count;
    for (const side of pattern===patterns[2] ? [1] : [-1,1]) {
      let j=0;
      for (let i=0;i<count;i++) {
        const at=(i+0.5+(pattern===patterns[1] ? side*0.25 : 0))*pitch;
        while (j+1<spans.length && spans[j+1].at<=at) j++;
        const span=spans[j], {dx,dz,last}=span;
        const roadWidth=box2(span.r).d;
        const offset=side*(roadWidth/2-0.14);
        const x=last.x+(at-span.at)*dx-offset*dz;
        const z=last.z+(at-span.at)*dz+offset*dx;
        if (highway && Math.abs(x-highway.x)<=highway.len/2+1) {
          const depth=Math.abs(z-highway.z);
          if (depth<3.8 || (depth<9.8 && mouths.some(at=>Math.abs(x-at)<15))) continue;
        }
        if (bankDistance(x,z)<1.5) continue;
        if (manual.some(o=>Math.hypot(o.x-x,o.z-z)<2)) continue;
        // Leave intersecting carriageways clear.
        if (carriageways.some(o=>{
          if (o===span.r) return false;
          const u=x-o.x,v=z-o.z,c=Math.cos(o.a),s=Math.sin(o.a);
          return Math.abs(u*c-v*s)<o.len/2 && Math.abs(u*s+v*c)<box2(o).d/2;
        })) continue;
        result.push({paved:!["sand","gravel"].includes(span.r.surface),type:"lamp",x,z,a:Math.atan2(side*dz,-side*dx),at,side,base:height(x,z)+(span.r.wide?0.17:["sand","gravel"].includes(span.r.surface)?0.12:0.16)});
      }
    }
  }
  for (const ends of nodes.values()) if(ends.length!==2) for(const end of ends) trace(end);
  for (const r of roads) if (!visited.has(r)) trace({r,sign:-1});
  return result;
}

// Share pole and lens geometry across the city, outside the selectable world.
export function lampView(scene, template) {
  const group=new T.Group();
  scene.add(group);
  const base=template.children[0];
  return lamps => {
    for(const mesh of group.children) mesh.dispose();
    group.clear();
    if(!lamps.length) return;
    const pose=new T.Object3D(), matrix=new T.Matrix4();
    for(const part of base.children) {
      part.updateMatrix();
      const instances=new T.InstancedMesh(part.geometry,part.material,lamps.length);
      lamps.forEach((o,i)=>{
        pose.position.set(o.x,o.base-0.025,o.z);
        pose.rotation.y=o.a;
        pose.updateMatrix();
        instances.setMatrixAt(i,matrix.multiplyMatrices(pose.matrix,part.matrix));
      });
      group.add(instances);
    }
  };
}

// Include neighbouring segments so pools of light continue around a bend.
export function lightRoads(profiles,lamps) {
  const bins=new Map();
  for (const o of lamps) {
    const x=o.x+1.42*Math.sin(o.a), z=o.z+1.42*Math.cos(o.a);
    const key=Math.floor(x/8)+":"+Math.floor(z/8);
    if (!bins.has(key)) bins.set(key,[]);
    bins.get(key).push([x,z]);
  }
  for (const [r,profile] of profiles) {
    const c=Math.cos(r.a),s=Math.sin(r.a), near=new Set();
    const n=Math.ceil(r.len/4);
    for(let i=0;i<=n;i++) {
      const along=(i/n-0.5)*r.len;
      const x=Math.floor((r.x+c*along)/8), z=Math.floor((r.z-s*along)/8);
      for(let u=x-1;u<=x+1;u++) for(let v=z-1;v<=z+1;v++) {
        for(const point of bins.get(u+":"+v)||[]) near.add(point);
      }
    }
    profile.lights=[];
    for(const [x,z] of near) {
      const a=(x-r.x)*c-(z-r.z)*s, b=(x-r.x)*s+(z-r.z)*c;
      if(Math.abs(a)<=r.len/2+5 && Math.abs(b)<7) profile.lights.push([a,b]);
    }
  }
}

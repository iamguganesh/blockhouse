import * as THREE from "three";
import { height } from "./config.js";

// Sweep one continuous cross-section along the exact lane used by drivers.
// Adjacent segments share their end frames, including on steep bank edges.
export function rampGeometry(paths, motorwayZ) {
  const vertices=[], colors=[], indices=[];
  const palette=new Map();
  function strip(frames, first, last, a, b, color) {
    if (!palette.has(color)) palette.set(color,new THREE.Color(color));
    const {r,g,b:blue}=palette.get(color);
    for(let i=first;i<=last;i++) {
      const {x,y,z,nx,nz,width}=frames[i];
      const j=vertices.length/3;
      for(const [side,inset,up] of [a,b]) {
        const u=side*width+inset;
        vertices.push(x+nx*u,y+up,z+nz*u);
        colors.push(r,g,blue);
      }
      if(i>first) indices.push(j-2,j-1,j,j,j-1,j+1);
    }
  }
  for(const path of paths) {
    const near=path.every(p=>p.z>motorwayZ);
    const points=path[0].z<path.at(-1).z ? path : [...path].reverse();
    const last=points.length-1;
    const frames=points.map((p,i)=>{
      const prev=points[i-1]||p, next=points[i+1]||p;
      const dx=next.x-prev.x, dz=next.z-prev.z, len=Math.hypot(dx,dz)||1;
      const taper=THREE.MathUtils.smoothstep(i,last-15,last-5);
      return {x:p.x,z:p.z,y:height(p.x,p.z)+p.lift,
        nx:-dz/len,nz:dx/len,width:0.615-0.095*taper};
    });
    const span=(a,b,color)=>strip(frames,0,last,a,b,color);
    span([-1,0.12,0.235],[1,-0.12,0.235],0x424b54);
    span([1,0,0],[-1,0,0],0x535d66);
    for(const sign of [-1,1]){
      const edge=(inset,y)=>[sign,-sign*inset,y];
      span(edge(0,0),edge(0,0.235),0x899197);
      span(edge(0,0.235),edge(0.12,0.235),0x59636b);
      strip(frames,near?11:4,last,edge(0.045,0.247),edge(0.095,0.247),0xede9d9);
      if(!near){
        const end=points.findLastIndex(p=>p.lift>0.65);
        const rail=(a,b,color)=>strip(frames,12,end,a,b,color);
        rail(edge(0,0.235),edge(0,0.46),0x83919a);
        rail(edge(0.062,0.46),edge(0.062,0.235),0x788691);
        rail(edge(0,0.46),edge(0.062,0.46),0xc5cccd);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

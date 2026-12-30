import * as T from "three";
import {streetlights,patterns} from "./streetlights.js";
import {height} from "./config.js";
import {facility} from "./life.js";

// Sidewalk trees are scenery, never separate lots or obstacles on the road graph.
export function plantingSites(objects,fixtures,net,profiles,spacing=8) {
  const occupied=new Map(), key=(x,z)=>x+":"+z;
  function reserve(p,r){
    const x=Math.floor(p.x/5), z=Math.floor(p.z/5);
    for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
      const k=key(i,j);
      if(!occupied.has(k)) occupied.set(k,[]);
      occupied.get(k).push({x:p.x,z:p.z,r});
    }
  }
  for(const p of fixtures) reserve(p,1.85);
  for(const p of net.lights) reserve(p,p.wide?4.6:3.6);
  for(const points of net.ramps) for(const p of points) reserve(p,2.6);
  for(const o of objects){
    if(o.type==="road" || o.type==="path") continue;
    if(o.type==="circle" || o.type==="gate" || o.type==="bridge"){
      reserve(o,4.9);
      continue;
    }
    reserve(facility(o).entrance,1.32);
    if(["tree","bin","bench","busstop","trafficPost"].includes(o.type))reserve(o,1.6);
  }
  const plants=[];
  for(const p of streetlights(objects,patterns[1],profiles,spacing)){
    if(!p.paved || (occupied.get(key(Math.floor(p.x/5),Math.floor(p.z/5)))||[])
      .some(o=>Math.hypot(o.x-p.x,o.z-p.z)<o.r)) continue;
    reserve(p,3);
    plants.push(p);
  }
  return plants;
}

export function avenues(scene){
  const group=new T.Group();
  scene.add(group);
  const crown=new T.IcosahedronGeometry(1,1), trunk=new T.CylinderGeometry(.043,.085,1.72,6);
  const bed=new T.BoxGeometry(.69,.044,.25);
  const mat=new T.MeshLambertMaterial({flatShading:true});
  return plants=>{
    for(const m of group.children)m.dispose();
    group.clear();
    if(!plants.length)return;
    const trees=new T.InstancedMesh(crown,mat,plants.length*4);
    const stems=new T.InstancedMesh(trunk,mat,plants.length);
    const beds=new T.InstancedMesh(bed,mat,plants.length);
    const pose=new T.Object3D(),color=new T.Color();
    function plant(mesh,i,x,y,z,a,w,h,d,c){
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.y=a;
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.set(c));
    }
    plants.forEach(({x,z,a},i)=>{
      const n=Math.sin(x*19.4+z*7.2), k=1+n*.15, y=height(x,z)+.18;
      plant(beds,i,x,y,z,a,1,1,1,0x5e5545);
      plant(stems,i,x,y+.85*k,z,a,1,k,1,0x675240);
      const palette=n<-.55?[0x536632,0x71863b,0x92a04b,0xa3ad58]:
        n>.6?[0x294f36,0x426d42,0x508049,0x719453]:
        [0x3b5932,0x50723b,0x6b883d,0x869e4d];
      for(let t=0;t<4;t++){
        const u=n*9+t*2.09,r=t===3?.06:.28*k;
        plant(trees,i*4+t,x+r*Math.cos(u),y+(1.76+t*.18)*k,z+r*Math.sin(u),
          u,.56*k,(.64+.13*n)*k,.51*k,palette[t]);
      }
    });
    trees.castShadow=trees.receiveShadow=true;
    group.add(trees,stems,beds);
  };
}

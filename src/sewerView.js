import * as T from "three";
import { height } from "./config.js";
import { roadProfiles, sections } from "./roadmesh.js";
import { project } from "./roads.js";

// X-ray view of the buried mains, only built while inspecting utilities.
export function sewerView(scene) {
  let pipes;
  const geometry=new T.CylinderGeometry(0.13,0.13,1,8);
  const material=new T.MeshBasicMaterial({depthTest:false,depthWrite:false,
    transparent:true,opacity:0.83});
  return objects=>{
    if(pipes) {
      scene.remove(pipes);
      pipes.dispose();
      pipes=null;
    }
    if (!objects) return;
    const roads=objects.filter(o=>o.type==="road" && !o.highway);
    const pumps=objects.filter(o=>o.type==="sewer" && o.capacity>0);
    const served=new Set(pumps.map(o=>o.drainId));
    const spans=[];
    const profiles=roadProfiles(roads);
    for (const r of roads) {
      const c=Math.cos(r.a),s=Math.sin(r.a);
      const color=served.has(r.drainId)?0x38edcd:0xff943d;
      let prev;
      for(const [u,v] of sections(r,profiles.get(r))) {
        const p={x:r.x+c*u+s*v,z:r.z-s*u+c*v};
        if (prev) spans.push([prev,p,color]);
        prev=p;
      }
    }
    for(const pump of pumps) {
      let best=Infinity, nearest;
      for(const r of roads) if(r.drainId===pump.drainId) {
        const p=project(r,pump), d=Math.hypot(p.x-pump.x,p.z-pump.z);
        if(d<best) { best=d; nearest=p; }
      }
      if(nearest) spans.push([pump,nearest,0x38edcd]);
    }
    if(!spans.length) return;
    pipes=new T.InstancedMesh(geometry,material,spans.length);
    const pose=new T.Object3D(),up=new T.Vector3(0,1,0);
    const point=p=>new T.Vector3(p.x,height(p.x,p.z)-0.38,p.z);
    spans.forEach(([a,b,color],i)=>{
      const start=point(a), end=point(b);
      pose.position.lerpVectors(start,end,0.5);
      pose.scale.y=start.distanceTo(end)+0.03;
      pose.quaternion.setFromUnitVectors(up,end.sub(start).normalize());
      pose.updateMatrix();
      pipes.setMatrixAt(i,pose.matrix);
      pipes.setColorAt(i,new T.Color(color));
    });
    pipes.renderOrder=8;
    scene.add(pipes);
  };
}

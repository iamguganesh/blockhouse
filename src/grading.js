import * as T from "three";
import { box2, height } from "./config.js";

// Tie the edges of level pads to the original terrain. The narrow verge
// uses at most half of the gap between adjacent zoned footprints.
export function gradeLots(scene, grass) {
  const mesh = new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({
    vertexColors:true, map:grass, side:T.DoubleSide, roughness:1,
  }));
  mesh.receiveShadow=true;
  mesh.name="Landscaped verges";
  scene.add(mesh);
  let previous=[];
  return roots => {
    const lots=roots.filter(root=>["flat","company","factory","store","farm","sewer"].includes(root.userData.owner.type));
    if (lots.length===previous.length && lots.every((root,i)=>root===previous[i])) return;
    previous=lots;
    const xyz=[],colors=[],uv=[],indices=[];
    const color=new T.Color(), lawn=new T.Color(0x87af76);
    for(const root of lots) {
      const o=root.userData.owner, {w,d}=box2(o);
      const c=Math.cos(o.a), s=Math.sin(o.a);
      const house=o.type==="flat", pad=root.children[0].position.y;
      const top=pad+(house || o.lotW ? 0.038 : 0);
      const rim=house ? 0x829859 : o.type==="farm" ? 0x977b52 : 0x938c7e;
      const dx=o.lotW && w%2===1 ? 0.49 : 0.095;
      const dz=o.lotD && d%2===1 ? 0.49 : 0.095;
      for (let edge=0;edge<4;edge++) {
        const n=Math.ceil((edge%2 ? d : w)*1.5);
        for (let i=0;i<=n;i++) {
          const t=2*i/n-1;
          const u=[t,1,-t,-1][edge],v=[-1,t,1,-t][edge];
          const bx=u*(w/2+dx),bz=v*(d/2+dz);
          const bottom=height(o.x+bx*c+bz*s,o.z-bx*s+bz*c)-0.025;
          for(const fraction of [0,0.42,1]) {
            const x=u*(w/2+dx*fraction),z=v*(d/2+dz*fraction);
            const X=o.x+x*c+z*s,Z=o.z-x*s+z*c;
            xyz.push(X,top+(bottom-top)*fraction,Z);
            uv.push((X+224)/448,1-(Z+122)/496);
            color.setHex(rim).lerp(lawn,fraction);
            colors.push(color.r,color.g,color.b);
          }
          if (i) for (const j of [0,1]) {
            const a=xyz.length/3-6+j;
            indices.push(a,a+3,a+1,a+1,a+3,a+4);
          }
        }
      }
    }
    mesh.geometry.dispose();
    const g=mesh.geometry=new T.BufferGeometry();
    mesh.visible=xyz.length>0;
    g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);
    g.computeVertexNormals();
  };
}

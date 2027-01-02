import {deck} from "./express.js";
import {miniature} from "./miniatures.js";
import {height} from "./config.js";

// Only houses use these variants. Normals account for pitched roofs,
// rotated lots and instanced details without adding a second roof mesh.
export const winterCover={value:0};
const painted=new WeakMap();
export function snowRoofs(root){
  root.traverse(m=>{
    const base=m.material;
    if(!base?.isMeshStandardMaterial || base.transparent || base.emissive.getHex() ||
       base.onBeforeCompile!==Object.getPrototypeOf(base).onBeforeCompile) return;
    if(!painted.has(base)){
      const mat=base.clone();
      mat.onBeforeCompile=shader=>{
        shader.uniforms.winterCover=winterCover;
        shader.fragmentShader="uniform float winterCover;\n"+shader.fragmentShader.replace(
          "#include <normal_fragment_maps>",`#include <normal_fragment_maps>
          float slope=inverseTransformDirection(normal,viewMatrix).y;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.91,.98),winterCover*smoothstep(.46,.82,slope));`);
      };
      painted.set(base,mat);
    }
    m.material=painted.get(base);
  });
  return root;
}
function plow(){
  return miniature("snowplow",p=>{
    const box=(...args)=>p("block",...args);
    box(0x28303c,0,.19,0,1.36,.2,.65);
    box(0xe97b22,-.36,.43,0,.71,.38,.69);
    box(0x485561,-.36,.64,0,.66,.05,.59);
    box(0xff9821,.32,.45,0,.56,.32,.73);
    box(0x28485b,.32,.72,0,.5,.28,.67);
    box(0xffac2d,.32,.89,0,.6,.07,.74);
    box(0xffdf42,.32,.98,0,.17,.13,.16);
    for(const side of [-1,1]){
      for(const x of [-.44,.43])
        p("tube",0x222328,x,.18,side*.34,.36,.14,.36,Math.PI/2);
      box(0xfff6be,.61,.46,side*.24,.04,.1,.14);
    }
    box(0xb63719,.83,.23,0,.13,.38,1.65,0,.21);
    box(0xffcf38,.83,.44,0,.15,.07,1.67,0,.21);
  });
}
export function streetCrew(o,rows,distances){
  let truck;
  const length=distances.at(-1);
  return (clock,detail)=>{
    if(!detail || clock<5 || clock>=7 || length<2.4 || o.tunnel){
      if(truck) truck.visible=false;
      return;
    }
    truck??=plow();
    truck.visible=true;
    const d=Math.min(length-1,Math.max(.92,(clock-5)*length/2-.85));
    let i=1;
    while(distances[i]<d) i++;
    const [u,v]=rows[i-1], dx=rows[i][0]-u,dz=rows[i][1]-v;
    const t=(d-distances[i-1])/(distances[i]-distances[i-1]||1);
    const x=u+t*dx,z=v+t*dz,c=Math.cos(o.a),s=Math.sin(o.a);
    truck.position.set(x,height(o.x+c*x+s*z,o.z-s*x+c*z)+.16+deck(o,x),z);
    truck.rotation.y=-Math.atan2(dz,dx);
    return truck;
  };
}

import * as T from "three";
import { animateMaterial } from "./feel/atmosphere.js";

// A fixed library keeps tree counts independent of geometry and material counts.
const library = new Map();
// A single repeating, mipmapped tile of overlapping leaf marks. The texture
// fades to its mean at city zoom without adding geometry or per-frame noise.
function leafTexture() {
  const size=128, pixels=new Uint8Array(size*size*4).fill(255);
  let seed=83;
  const random=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296;
  for (let i=0;i<2400;i++) {
    const x=random()*size, y=random()*size, angle=random()*Math.PI;
    const c=Math.cos(angle), s=Math.sin(angle), r=1.8+random()*3;
    const shade=85+random()*170;
    for(let j=-5;j<=5;j++) for(let k=-5;k<=5;k++) {
      const u=j*c+k*s, v=k*c-j*s;
      if (Math.abs(u)/r+(v/(r*0.55))**2>1) continue;
      const offset=4*((Math.floor(x+j)&127)+size*(Math.floor(y+k)&127));
      const value=shade+(v<0?-23:0);
      pixels[offset]=pixels[offset+1]=pixels[offset+2]=value;
    }
  }
  const map=new T.DataTexture(pixels,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}
const paint = new T.MeshStandardMaterial({
  vertexColors:true, roughness:0.96, map:leafTexture(), color:new T.Color().setScalar(1.48),
});
const still = paint.clone();
animateMaterial(paint, "wind");
const palettes = [
  [0x234932, 0x4c813a, 0xa5bf59],
  [0x193f32, 0x407335, 0x8ca747],
  [0x6b3121, 0xbf5522, 0xf4b841],
  [0x435953, 0x90a9a0, 0xf1f6ef],
];
const fir = [0x143b37, 0x286248, 0x689351];
let season = 0;
function recolor({geo, pine, tones}) {
  const palette = pine && season !== 3 ? fir : palettes[season===4?1:season===5?2:season];
  const [base, mid, tip] = palette.map(hex => new T.Color(hex));
  const color = new T.Color(), attr = geo.attributes.color;
  for (let i=0;i<tones.length;i++) {
    const t = tones[i];
    if (t < 0) continue; // Unpainted bark stays brown, even in snow.
    if (t < 0.5) color.copy(base).lerp(mid,t*2);
    else color.copy(mid).lerp(tip,t*2-1);
    attr.setXYZ(i,color.r,color.g,color.b);
  }
  attr.needsUpdate = true;
}
export function treeSeason(value) {
  if (season === value) return;
  season = value;
  for (const entry of library.values()) recolor(entry);
}

const leaf = new T.IcosahedronGeometry(1,0).attributes.position;
const tau = 2*Math.PI;
function geometry(pine, dense, variant) {
  const key = [pine,dense,variant].join("/");
  if (library.has(key)) return library.get(key).geo;
  const xyz=[], colors=[], tones=[], crowns=[];
  let seed = 517+variant*127;
  const random = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
  function vertex(x,y,z,t,bark) {
    xyz.push(x,y,z);
    tones.push(t < 0 ? -1 : Math.min(1,t));
    if (bark) colors.push(bark.r,bark.g,bark.b);
    else colors.push(0,0,0);
  }
  // Tapered leaders and limbs, with an uneven dark side to the bark.
  function limb(start,end,r,h,sides) {
    const axis = end.clone().sub(start).normalize();
    const u = new T.Vector3(1,0,0).cross(axis).normalize();
    const v = axis.clone().cross(u);
    const point = (p,i,k) => p.clone().addScaledVector(u,k*Math.cos(i*tau/sides))
      .addScaledVector(v,k*Math.sin(i*tau/sides));
    for (let i=0;i<sides;i++) {
      const a=point(start,i,r), b=point(start,i+1,r), c=point(end,i+1,h), d=point(end,i,h);
      const bark = new T.Color(0x73533b).multiplyScalar(0.62+random()*0.6);
      for (const p of [a,b,c,a,c,d]) vertex(p.x,p.y,p.z,-1,bark);
    }
  }
  const vec = (x,y,z) => new T.Vector3(x,y,z);
  limb(vec(0,-0.08,0),vec(0,pine?2.55:1.65,0),0.138,0.038,6);
  if (pine) {
    // Unequal lengths and drooping tips break up the outline of each whorl.
    const layers=dense?7:5;
    for(let j=0;j<layers;j++) {
      const t=j/(layers-1), y=0.79+1.93*t, radius=0.94-0.62*t;
      const n=dense?24:12, ring=[];
      for(let i=0;i<n;i++) {
        const angle=(i+0.24*random())*tau/n+j*1.9;
        const r=radius*((i%2?0.56:0.91)+random()*0.25);
        ring.push([r*Math.cos(angle),y+(i%2?0.14:-0.12)+random()*0.14,r*Math.sin(angle)]);
      }
      for(let i=0;i<n;i++) {
        const a=ring[i], b=ring[(i+1)%n], tone=0.07+t*0.48+random()*0.16;
        vertex(0,y+0.94-t*0.13,0,tone+0.2);
        vertex(...b,tone); vertex(...a,tone);
        vertex(0,y-0.08,0,0.01);
        vertex(...a,tone*0.55); vertex(...b,tone*0.55);
      }
    }
  } else {
    function clump(x,y,z,r,h,tone) {
      crowns.push({start:tones.length,x,y,z});
      const angle=random()*tau, c=Math.cos(angle), s=Math.sin(angle);
      for(let i=0;i<leaf.count;i++) {
        const a=leaf.getX(i), b=leaf.getY(i), d=leaf.getZ(i);
        const k=1+0.14*Math.sin(a*12+b*17+d*5+angle);
        vertex(x+r*k*(a*c-d*s),y+h*k*b,z+r*k*(a*s+d*c),
          Math.max(0,tone+b*0.22+0.054*Math.sin(a*11+d*7)));
      }
    }
    const n=dense?8:5;
    for(let i=0;i<n;i++) {
      const a=i*2.4+variant, r=0.58+random()*0.25;
      const x=r*Math.cos(a), z=r*Math.sin(a), y=1.72+random()*0.69;
      if (dense || i<3) limb(vec(0,0.69+random()*0.35,0),vec(x,y,z),0.067,0.025,3);
      clump(x,y,z,0.72,0.75,0.22+0.31*(y-1.72));
      if (dense) clump(x*1.22,y+0.4,z*1.22,0.41,0.49,0.49+random()*0.23);
    }
    clump(0,2.17,0,1.04,0.87,0.41);
    for (let i=0;i<(dense?4:2);i++) {
      const a=i*2.4;
      clump(0.39*Math.cos(a),2.68+random()*0.31,0.39*Math.sin(a),0.66,0.69,0.62+random()*0.12);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const normal=geo.attributes.normal, pos=geo.attributes.position;
  const uv=[], v=new T.Vector3();
  // Project each face along its dominant axis to avoid stretched leaf marks.
  for (let i=0;i<pos.count;i+=3) {
    const a=Math.abs(normal.getX(i)), b=Math.abs(normal.getY(i)), c=Math.abs(normal.getZ(i));
    for (let j=i;j<i+3;j++) {
      v.fromBufferAttribute(pos,j);
      uv.push((a>b && a>c ? v.z : v.x)*0.56, (b>a && b>c ? v.z : v.y)*0.56);
    }
  }
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  // Round individual sprays while keeping distinct shadows between them.
  const radial=new T.Vector3();
  for (const {start,x,y,z} of crowns) for (let i=start;i<start+leaf.count;i++) {
    radial.set(pos.getX(i)-x,pos.getY(i)-y,pos.getZ(i)-z).normalize();
    v.fromBufferAttribute(normal,i).lerp(radial,0.78).normalize();
    normal.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeBoundingSphere();
  const entry={geo,pine,tones};
  library.set(key,entry);
  recolor(entry);
  return geo;
}

export function tree(group,x,z,pine=false,scale=0.72,seed=x*37+z*53) {
  const variant=Math.abs(Math.round(seed))%3;
  const m=new T.Mesh(geometry(!!pine,true,variant),paint);
  m.name=pine?"Fir":"Broadleaf";
  m.position.set(x,0,z);
  m.rotation.y=seed*2.4;
  m.scale.set(scale,scale*(0.94+0.13*Math.abs(Math.sin(seed))),scale);
  m.castShadow=m.receiveShadow=true;
  m.userData.essential=true;
  group.add(m);
  return m;
}

// Preserve the original root arrays for clearance and view culling.
// At skyline scale, one crown replaces the individual limbs and leaf
// clusters. Keep the same root, tint, clearance ID and seasonal palette.
const distantPaint = new T.MeshLambertMaterial({vertexColors:true});
function distantCrown(pine) {
  const key=pine?"far-fir":"far-oak";
  if(library.has(key)) return library.get(key).geo;
  const geo = pine
    ? new T.ConeGeometry(1.04,3.35,7).translate(0,1.77,0)
    : new T.IcosahedronGeometry(1,0).scale(1.53,1.68,1.53).translate(0,1.96,0);
  const pos=geo.attributes.position;
  const tones=Array.from({length:pos.count},(_,i)=>.12+.64*pos.getY(i)/3.65);
  geo.setAttribute("color",new T.BufferAttribute(new Float32Array(pos.count*3),3));
  const entry={geo,pine,tones};
  library.set(key,entry);
  recolor(entry);
  return geo;
}

export function woodland(woods,height,reduced) {
  return [true,false].map(pine => {
    const spots=woods.filter((_,i)=>(i%3!==0)===pine);
    const m=new T.InstancedMesh(geometry(pine,false,0),reduced?still:paint,spots.length);
    const d=new T.Object3D();
    spots.forEach(([x,z,k],i)=>{
      d.position.set(x,height(x,z),z);
      d.rotation.y=i*2.4;
      const width=k*(0.91+0.13*Math.sin(i*5));
      d.scale.set(width,k,width);
      d.updateMatrix();
      m.setMatrixAt(i,d.matrix);
      m.setColorAt(i,new T.Color().setRGB(0.91+0.18*Math.sin(i*17),0.92+0.08*Math.cos(i*7),0.88+0.13*Math.sin(i)));
    });
    m.castShadow=m.receiveShadow=true;
    m.computeBoundingSphere();
    const detail=m.geometry, paintNear=m.material, distant=distantCrown(pine);
    return {m,spots,source:m.instanceMatrix.array.slice(),setDistant(far){
      m.geometry=far ? distant : detail;
      m.material=far ? distantPaint : paintNear;
      m.castShadow=!far;
    }};
  });
}

// Narrow ornamental varieties keep branches out of the drive and next lot.
// Use a common geometry per lot so the renderer can batch paired trees.
export function gardenTree(group,x,z,radius,height,seed,pine=false) {
  const geo=geometry(pine,false,Math.abs(Math.round(seed))%3);
  if (!geo.userData.radius) {
    const pos=geo.attributes.position;
    let r=0;
    for(let i=0;i<pos.count;i++) r=Math.max(r,Math.hypot(pos.getX(i),pos.getZ(i)));
    geo.userData.radius=r;
    geo.computeBoundingBox();
  }
  const m=new T.Mesh(geo,paint);
  m.name="Garden tree";
  m.position.set(x,0.055,z);
  m.rotation.y=seed*2.4+x*7+z;
  const width=radius/geo.userData.radius;
  m.scale.set(width,height/geo.boundingBox.max.y,width);
  m.castShadow=m.receiveShadow=true;
  m.userData.essential=true;
  group.add(m);
}

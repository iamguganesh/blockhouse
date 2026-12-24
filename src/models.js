import * as THREE from 'three';
import {ITEMS,height} from './config.js';
const box=new THREE.BoxGeometry(1,1,1), ball=new THREE.IcosahedronGeometry(.5,2), pole=new THREE.CylinderGeometry(.5,.5,1,14), cone=new THREE.ConeGeometry(.5,1,12);
const cache={};
const mat=(c,glow)=>cache[c+(glow?'g':'')]??=new THREE.MeshStandardMaterial({color:c,roughness:glow?.2:.8,emissive:glow?0xffb347:0,emissiveIntensity:0});
export const glowMats=()=>Object.keys(cache).filter(k=>k.endsWith('g')).map(k=>cache[k]);
function add(g,c,x,y,z,w,h,d,geo=box,glow){
 const m=new THREE.Mesh(geo,mat(c,glow));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
const sub=(g,x,y,z,r=0)=>{const s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=r;g.add(s);return s;};
const DARK=0x34424a, WOOD=0x9b6b43, TRIM=0xfff1dc, GLASS=0x6f9fb4;
export function tree(g,x,z,pine){
 add(g,0x7a5236,x,.6,z,.22,1.2,.22,pole);
 if(pine)[0,1,2].forEach(i=>add(g,[0x3f7048,0x4b8052,0x5a905c][i],x,1.3+i*.5,z,1.5-i*.35,.9,1.5-i*.35,cone));
 else[[0,1.5,0,1.3,0x4f8a52],[.4,1.8,.15,.9,0x6aa35a],[-.35,1.9,-.2,.8,0x86b866],[.05,2.2,0,.7,0x97c470]].forEach(([a,y,b,s,c])=>add(g,c,x+a,y,z+b,s,s,s,ball));}
function bench(g,x,z,r){const s=sub(g,x,0,z,r);
 [-.12,.12].forEach(v=>add(s,WOOD,0,.45,v,1.4,.07,.2));[.65,.85].forEach(y=>add(s,WOOD,0,y,-.27,1.4,.14,.07));
 [-.6,.6].forEach(v=>add(s,DARK,v,.3,-.05,.08,.6,.45));}
export function car(g,x,z,c,r){const s=sub(g,x,0,z,r);
 add(s,c,0,.45,0,1,.42,2);add(s,c,0,.82,-.15,.92,.36,1.05);add(s,GLASS,0,.84,-.15,.95,.26,.9);
 for(const a of [-.5,.5]){for(const b of [-.65,.65])add(s,0x222222,a,.28,b,.2,.48,.48,pole).rotation.z=Math.PI/2;
  add(s,0xfff0b0,a*.6,.48,1.01,.2,.12,.04,box,true);add(s,0xc4302b,a*.6,.48,-1.01,.2,.1,.04);}}
const roof=new THREE.ConeGeometry(.707,1,4).rotateY(Math.PI/4);
function flat(g,o){
 const wall=[0xd98f73,0xe9c9a1,0xa9bfa8][o.style%3], q=o.units[0].quality, H=1.7, n=o.floors;
 add(g,0xb8aea0,0,.12,0,4.8,.24,4.6);
 for(let f=0;f<n;f++){const y=.24+f*H;
  add(g,wall,0,y+H/2,0,3.6,H,3.6);add(g,TRIM,0,y+H,0,3.8,.14,3.8);
  for(let side=0;side<4;side++){const s=sub(g,0,y,0,side*Math.PI/2), front=side===0;
   for(const x of front&&!f?[.9]:[-.9,.9]){
    add(s,TRIM,x,.92,1.82,1,1,.08);add(s,GLASS,x,.92,1.87,.84,.84,.03,box,true);add(s,TRIM,x,.92,1.9,.05,.84,.03);add(s,TRIM,x,.4,1.93,1.15,.09,.22);
    if(q>1)add(s,0xc4553d,x,1.48,2,1.1,.07,.4).rotation.x=.3;}
   if(front&&f){add(s,0x9d968c,0,.08,2.15,2.9,.12,.7);add(s,DARK,0,.72,2.47,2.9,.06,.06);
    for(let x=-1.4;x<=1.4;x+=.2)add(s,DARK,x,.44,2.47,.035,.55,.035);
    add(s,0x704b39,0,.7,1.83,.6,1.25,.08);add(s,0x5f9a57,1.2,.35,2.2,.35,.4,.35,ball);}
  }
 }
 add(g,0x704b39,-.8,.94,1.84,.7,1.4,.1);add(g,0xf2b84b,-.55,.95,1.91,.07,.07,.07,ball);
 add(g,0xfff0b0,-.8,1.75,1.9,.16,.1,.1,box,true);add(g,0xd5cdbf,-.8,.08,2.45,1,.16,.4);
 for(let f=1;f<n;f++)for(let i=0;i<9;i++)add(g,0x9d968c,-2.12,.24+(f-1)*H+(i+1)*H/9,(f%2?1:-1)*(1.6-i*.4),.55,.12,.42);
 const top=.3+n*H;
 if(n===1){add(g,0xa8503a,0,top+.62,0,4.3,1.3,4.3,roof);add(g,0x8d6b5a,1,top+.9,-.8,.4,1,.4);}
 else{for(let side=0;side<4;side++)add(sub(g,0,top,0,side*Math.PI/2),TRIM,0,.22,1.75,3.7,.36,.18);
  add(g,0x8c9498,-.8,top+.5,-.8,1,.9,1);add(g,0x4f7f9c,.9,top+.55,-.7,.8,.8,.8,pole);}
 if(q>2)for(const x of [-.7,.7])add(g,0x24476b,x,n===1?top+.75:top+.3,1,1,.06,1).rotation.x=.55;
}
function ribbon(g,o,width,color,off,lift){
 const geo=new THREE.PlaneGeometry(o.len,width,Math.ceil(o.len),1);geo.rotateX(-Math.PI/2);geo.translate(0,0,off);
 const p=geo.attributes.position, c=Math.cos(o.a), s=Math.sin(o.a);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,height(o.x+x*c+z*s,o.z-x*s+z*c)+lift);}
 geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat(color));m.receiveShadow=true;m.userData.own=true;g.add(m);}
export function model(o){
 const g=new THREE.Group(), t=o.type, {w,d}=ITEMS[t];
 g.position.set(o.x,0,o.z);g.rotation.y=o.a;
 if(t==='road'){ribbon(g,o,2.2,0x4d535b,0,.1);for(const e of [-1.2,1.2])ribbon(g,o,.25,0xd6cfc0,e,.16);
  const c=Math.cos(o.a),s=Math.sin(o.a);
  for(let x=-o.len/2+.6;x<o.len/2;x+=1.6)add(g,0xf4e7b0,x,height(o.x+x*c,o.z-x*s)+.13,0,.7,.02,.1);return g;}
 if(t==='path'){ribbon(g,o,1,0xcdb68f,0,.09);return g;}
 const b=sub(g,0,0,0), c=Math.cos(o.a), s=Math.sin(o.a);
 b.position.y=Math.max(...[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,j])=>height(o.x+i*w/2*c+j*d/2*s,o.z-i*w/2*s+j*d/2*c)));
 if(['flat','parking','park','store'].includes(t))add(b,0x8d8275,0,-1,0,w,2,d);
 if(t==='flat')flat(b,o);
 if(t==='parking'){add(b,0x5b616a,0,.04,0,w,.08,d);for(let i=0;i<5;i++)add(b,0xffffff,-2.3+i*1.15,.09,0,.06,.02,2.6);
  car(b,-1.72,0,0xc4553d,0);car(b,.58,0,0x3f6f9c,Math.PI);}
 if(t==='park'){add(b,0x8fbf6a,0,.05,0,w,.1,d);add(b,0xd8c3a0,0,.11,0,1,.03,d);
  tree(b,-2.6,-2.6);tree(b,2.6,2.5,true);tree(b,-2.6,2.6,true);bench(b,-1.2,1,Math.PI/2);bench(b,1.2,1,-Math.PI/2);
  add(b,0xd6cfc0,0,.25,-.3,1.6,.4,1.6,pole);add(b,0x7fc3d6,0,.47,-.3,1.35,.05,1.35,pole);add(b,0xd6cfc0,0,.75,-.3,.25,.7,.25,pole);
  for(const x of [1.2,2.8])for(const z of [-.4,.4])add(b,0xc4553d,x,.9,-2+z,.1,1.8,.1,pole).rotation.x=-z*.4;
  add(b,0xc4553d,2,1.75,-2,1.8,.1,.1);for(const x of [1.6,2.4]){add(b,DARK,x,1.15,-2,.04,1.2,.04);add(b,0xf2b84b,x,.55,-2,.45,.08,.3);}
  add(b,0x3f8f9c,-2,.7,-1.4,.6,.1,1.8).rotation.x=.55;add(b,WOOD,-2,.6,-2.4,.6,1.2,.4);}
 if(t==='store'){add(b,0x3f7f78,0,1.1,-.3,4.6,2.2,2.6);add(b,TRIM,0,2.3,-.3,4.9,.24,2.9);
  add(b,0x9fd0d8,-.8,.95,1.02,2.4,1.3,.05,box,true);add(b,0x704b39,1.4,.85,1.03,.8,1.7,.06);
  for(let i=0;i<10;i++)add(b,i%2?TRIM:0xc4553d,-2.07+i*.46,1.8,1.35,.46,.08,.8).rotation.x=.3;
  add(b,0xf2b84b,0,2.75,.9,2.4,.6,.12,box,true);
  for(const x of [-2.32,2.32])add(b,GLASS,x,1.2,-.3,.05,.8,1.4,box,true);
  add(b,0x704b39,-1,.8,-1.62,.8,1.6,.06);add(b,WOOD,1,.3,-1.9,.6,.6,.5);add(b,0x55705a,1.8,.45,-1.9,.5,.9,.5,pole);
  for(let i=0;i<3;i++){add(b,WOOD,-1.9+i*.6,.25,1.45,.5,.3,.4);add(b,[0xe8843c,0xc4553d,0x7aa84f][i],-1.9+i*.6,.45,1.45,.4,.2,.3,ball);}}
 if(t==='lamp'){add(b,DARK,0,.1,0,.4,.2,.4,pole);add(b,DARK,0,1.4,0,.12,2.8,.12,pole);add(b,0xfff0b0,0,2.9,0,.45,.4,.45,ball,true);add(b,DARK,0,3.15,0,.6,.25,.6,cone);}
 if(t==='tree')tree(b,0,0,(o.id.charCodeAt(o.id.length-1))%2);
 if(t==='bench')bench(b,0,0,0);
 if(t==='fence')for(let x=-1.4;x<=1.4;x+=.35){add(b,TRIM,x,.4,0,.12,.8,.08);if(!x||x<1.2)add(b,TRIM,x+.17,.55,0,.36,.08,.05);}
 return g;
}

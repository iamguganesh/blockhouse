import * as THREE from 'three';
import {ITEMS,price,height,edge,box2,LAKES,WOODS} from './config.js';
import {model,glowMats,car} from './models.js';
import {make,fresh,load,save,demand,tick,arrivals} from './sim.js';
const $=id=>document.getElementById(id);
let state=load()||fresh(), speed=1, sel=null, build=null, high=true;
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(), cam=new THREE.OrthographicCamera(), target=new THREE.Vector3();
const hemi=new THREE.HemisphereLight(0xfff4e0,0x56705a,1.6), sun=new THREE.DirectionalLight(0xffe2b8,2);
sun.position.set(-12,24,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34});scene.add(hemi,sun);
const inside=(list,x,z,pad)=>list.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+pad);
const lg=new THREE.PlaneGeometry(180,180,220,220);lg.rotateX(-Math.PI/2);
{const p=lg.attributes.position,cols=[],c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z));
  c.set(inside(LAKES,x,z,1.2)?0xd9c692:inside(WOODS,x,z,1)?0x557f45:Math.hypot(x,z)<edge(Math.atan2(z,x))?0x8fbc62:0x6b9752)
   .offsetHSL(Math.sin(x*.31+z*.17)*.012,0,Math.sin(x*1.7)*Math.sin(z*2.3)*.025+Math.sin(x*.23)*Math.sin(z*.29)*.03);cols.push(c.r,c.g,c.b);}
 lg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));lg.computeVertexNormals();}
const land=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));land.receiveShadow=true;
const world=new THREE.Group();scene.add(land,world,sun.target);
const water=new THREE.MeshStandardMaterial({color:0x3e93b0,roughness:.12,metalness:.25,transparent:true,opacity:.88});
for(const [x,z,r] of LAKES){const m=new THREE.Mesh(new THREE.CircleGeometry(r*.92,64).rotateX(-Math.PI/2),water);m.position.set(x,-.22,z);scene.add(m);}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function scatter(geo,color,spots,lift,sx,sy){const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color,roughness:1}),spots.length),d=new THREE.Object3D();
 spots.forEach(([x,z,k],i)=>{d.position.set(x,height(x,z)+lift*k,z);d.scale.set(sx*k,sy*k,sx*k);d.updateMatrix();m.setMatrixAt(i,d.matrix);});
 m.castShadow=sy>1;m.receiveShadow=true;scene.add(m);}
const free=(x,z)=>!inside(LAKES,x,z,1)&&!(Math.abs(z-2.5)<3&&x>-11);
const woods=[];for(const [a,b,r] of WOODS)for(let i=0;i<r*r*.8;i++){const t=rnd()*7,q=Math.sqrt(rnd())*r,x=a+Math.cos(t)*q,z=b+Math.sin(t)*q;if(free(x,z))woods.push([x,z,.7+rnd()*.7]);}
for(let i=0;i<650;i++){const t=rnd()*7,q=edge(t)+1+rnd()*24,x=Math.cos(t)*q,z=Math.sin(t)*q;if(free(x,z))woods.push([x,z,.8+rnd()*.8]);}
scatter(new THREE.CylinderGeometry(.5,.7,1,7),0x74503a,woods,.5,.35,1.2);
scatter(new THREE.ConeGeometry(.5,1,9),0x3f7048,woods,1.6,2,2.1);
scatter(new THREE.ConeGeometry(.5,1,9),0x5a9155,woods,2.5,1.4,1.7);
const tufts=(n,keep)=>{const a=[];while(a.length<n){const x=rnd()*120-60,z=rnd()*120-60;if(keep(x,z))a.push([x,z,.6+rnd()*.8]);}return a;};
const open=(x,z)=>free(x,z)&&Math.hypot(x,z)>12;
scatter(new THREE.ConeGeometry(.5,1,5),0x79a94f,tufts(1200,open),.15,.25,.35);
scatter(new THREE.IcosahedronGeometry(.5,0),0xf3e3a0,tufts(250,open),.12,.2,.2);
scatter(new THREE.IcosahedronGeometry(.5,0),0x9a958c,tufts(120,open),.1,.8,.5);
const movers=[];
const mark=new THREE.Mesh(new THREE.BoxGeometry(1,.15,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.55,depthTest:false}));
mark.visible=false;scene.add(mark);
function draw(){
 world.traverse(m=>m.userData.own&&m.geometry.dispose());world.clear();
 for(const o of state.objects)world.add(model(o));
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,high?2:1));renderer.setSize(innerWidth,innerHeight);
 const h=16,w=h*innerWidth/innerHeight;
 Object.assign(cam,{left:-w,right:w,top:h,bottom:-h});cam.updateProjectionMatrix();
}
const note=t=>{$('note').textContent=t;clearTimeout(note.t);note.t=setTimeout(()=>$('note').textContent='',3500);};
function hud(){$('money').textContent='₹'+state.money.toLocaleString('en-IN');
 $('date').textContent=`Month ${Math.ceil(state.day/30)}, day ${(state.day-1)%30+1}`;}
const corners=o=>{const {w,d}=box2(o),c=Math.cos(o.a),n=Math.sin(o.a);
 return [[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[o.x+i*w/2*c+j*d/2*n,o.z-i*w/2*n+j*d/2*c]);};
const hit=(a,b)=>{const A=corners(a),B=corners(b);return [a.a,a.a+Math.PI/2,b.a,b.a+Math.PI/2].every(t=>{
 const f=P=>P.map(([x,z])=>x*Math.cos(t)-z*Math.sin(t)),p=f(A),q=f(B);return Math.max(...p)>Math.min(...q)+.05&&Math.max(...q)>Math.min(...p)+.05;});};
const fits=b=>[...corners(b),[b.x,b.z]].every(([x,z])=>Math.hypot(x,z)<edge(Math.atan2(z,x))&&!inside(LAKES,x,z,.5)&&!inside(WOODS,x,z,0))&&!state.objects.some(o=>!(ITEMS[o.type].line&&ITEMS[b.type].line)&&hit(o,b));
function showMark(o,color){const {w,d}=box2(o);mark.position.set(o.x,height(o.x,o.z)+.3,o.z);mark.rotation.y=o.a;
 mark.scale.set(w,1,d);mark.material.color.set(color);mark.visible=true;}
function panel(html,actions=[]){
 const p=$('panel');p.hidden=!html;p.innerHTML=html||'';
 if(!html)return;
 const row=document.createElement('div');
 for(const [label,fn,off] of actions){const b=document.createElement('button');b.textContent=label;b.disabled=!!off;b.onclick=fn;row.append(b);}
 p.append(row);
}
function close(){sel=build=null;mark.visible=false;panel();bar();}
function spend(n){if(state.money<n){note(`You need ₹${n-state.money} more`);return false;}state.money-=n;return true;}
function changed(){draw();save(state);hud();refresh();}
function refresh(){
 if(build){
  const it=ITEMS[build.type];
  if(build.x===undefined)return panel(it.line?(build.from?'Tap where it ends.':'Tap where it starts.'):`Tap anywhere on the land to place: ${it.name}, ₹${it.cost}`,[['Done',close]]);
  const ok=fits(build),cost=price(build);showMark(build,ok?0x3ddc84:0xe5484d);
  return panel(`${it.name}, ₹${cost}. ${ok?'Good spot':'Can’t build here'}`,[
   ['Build',()=>{if(!spend(cost))return;state.objects.push(make(build.type,build.x,build.z,build.a,build.len));if(it.line)build.from=build.end;delete build.x;mark.visible=false;changed();},!ok],
   ...(it.line?[]:[['Turn',()=>{build.a+=Math.PI/12;refresh();}]]),['Done',close]]);
 }
 if(!sel)return;
 showMark(sel,0xf2b84b);
 const actions=[];let html=`${ITEMS[sel.type].name}. Upkeep ₹${ITEMS[sel.type].upkeep} a month${''}`;
 if(sel.type==='flat'){
  html=sel.units.map((u,i)=>{const d=demand(state,sel,u);
   return `<p><b>${['Ground','First','Second','Third'][i]} floor home</b>: ${u.occupied?'rented':'vacant'}, ₹${u.rent}<br>Demand ${d.score}/100, condition ${Math.round(u.cond)}%, quality ${u.quality}<br>${d.why.join('. ')}</p>`;}).join('');
  const each=fn=>()=>{sel.units.forEach(fn);changed();};
  const repair=Math.round(sel.units.reduce((a,u)=>a+(100-u.cond)*8,0)), lvl=sel.units[0].quality;
  actions.push(['Rent −50',each(u=>u.rent=Math.max(100,u.rent-50))],['Rent +50',each(u=>u.rent+=50)],
   [`Repair ₹${repair}`,()=>{if(spend(repair))each(u=>u.cond=100)();},!repair],
   ['Upgrade ₹3000',()=>{if(spend(3000))each(u=>u.quality++)();},lvl>=3],
   ['Add floor ₹6000',()=>{if(spend(6000)){sel.floors++;sel.units.push({...sel.units[0],cond:100,occupied:false});changed();}},sel.floors>=4]);
 }
 if(!sel.fixed)actions.push(['Remove',()=>{if(actions.sure){state.objects.splice(state.objects.indexOf(sel),1);sel=null;close();changed();}else{actions.sure=true;note('Tap Remove again to confirm. No refund.');}}],['Close',close]);
 panel(html,actions);
}
function bar(){
 $('bar').innerHTML='';
 for(const [type,i] of Object.entries(ITEMS)){const b=document.createElement('button');b.textContent=i.name;
  b.className=build?.type===type?'on':'';b.onclick=()=>{sel=null;mark.visible=false;build={type,a:0};bar();refresh();};$('bar').append(b);}
}
$('speed').onclick=e=>{speed={1:3,3:0,0:1}[speed];e.target.textContent=speed?speed+'×':'Paused';};
$('menu').onclick=()=>{close();panel('Your neighborhood saves automatically.',[
 ['Save',()=>note(save(state)?'Saved':'This browser blocked saving')],
 ['Load',()=>{const s=load();if(s){state=s;close();draw();hud();}else note('No saved game');}],
 [`Graphics: ${high?'high':'low'}`,()=>{high=!high;sun.castShadow=high;resize();close();}],
 ['New game',()=>panel('Erase this neighborhood?',[['Yes, erase',()=>{state=fresh();close();changed();}],['Keep it',close]])],
 ['Close',close]]);};
const ray=new THREE.Raycaster(), ground=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function tap(x,y){
 ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);
 const hits=ray.intersectObjects(world.children,true);
 if(!build&&hits.length){let m=hits[0].object;while(m.parent!==world)m=m.parent;
  sel=state.objects[world.children.indexOf(m)];return refresh();}
 const p=ray.intersectObject(land)[0]?.point;
 if(!build||!p)return close();
 if(!ITEMS[build.type].line){build.x=p.x;build.z=p.z;return refresh();}
 let pt=[p.x,p.z];
 for(const o of state.objects)if(o.len)for(const s of [-.5,.5]){const e=[o.x+Math.cos(o.a)*o.len*s,o.z-Math.sin(o.a)*o.len*s];if(Math.hypot(e[0]-p.x,e[1]-p.z)<1.5)pt=e;}
 if(!build.from){build.from=pt;return refresh();}
 const [ax,az]=build.from,len=Math.hypot(pt[0]-ax,pt[1]-az);if(len<1)return;
 Object.assign(build,{x:(ax+pt[0])/2,z:(az+pt[1])/2,a:Math.atan2(az-pt[1],pt[0]-ax),len,end:pt});refresh();
}
let yaw=.8,pitch=.62;
const zoom=f=>{cam.zoom=THREE.MathUtils.clamp(cam.zoom*f,.25,4);cam.updateProjectionMatrix();};
const pts=new Map();let moved=0,multi=false;
const el=renderer.domElement;
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);if(!pts.size){moved=0;multi=false;}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1)multi=true;};
el.onpointermove=e=>{
 const old=pts.get(e.pointerId);if(!old)return;
 const two=()=>{const [a,b]=[...pts.values()];return [Math.hypot(a[0]-b[0],a[1]-b[1]),Math.atan2(b[1]-a[1],b[0]-a[0])];};
 const before=pts.size===2&&two(), dx=e.clientX-old[0], dy=e.clientY-old[1];
 pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
 if(before){const now=two();yaw+=Math.atan2(Math.sin(now[1]-before[1]),Math.cos(now[1]-before[1]));return zoom(now[0]/before[0]);}
 if(multi)return;
 const k=32/cam.zoom/innerHeight, c=Math.cos(yaw), n=Math.sin(yaw), f=dy*k/Math.sin(pitch);
 target.x=THREE.MathUtils.clamp(target.x-c*dx*k-n*f,-55,55);
 target.z=THREE.MathUtils.clamp(target.z+n*dx*k-c*f,-55,55);
};
el.onpointerup=e=>{pts.delete(e.pointerId);if(!pts.size&&!multi&&moved<10)tap(e.clientX,e.clientY);};
el.onpointercancel=e=>pts.delete(e.pointerId);
el.onwheel=e=>zoom(e.deltaY<0?1.1:.9);
addEventListener('resize',resize);
const day=new THREE.Color(0xb9d8d6), night=new THREE.Color(0x24324f);
scene.background=new THREE.Color();
let last=performance.now(),acc=0,clock=8;
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.1,(now-last)/1000);last=now;
 acc+=dt*speed;clock=(clock+dt*speed*.4)%24;
 if(acc>2){acc=0;const msg=tick(state);hud();if(msg){note(msg);save(state);if(sel)refresh();}}
 const light=THREE.MathUtils.clamp(Math.sin((clock-6)/24*Math.PI*2)*1.8+.3,0,1);
 scene.background.lerpColors(night,day,light);hemi.intensity=.6+light;sun.intensity=.2+light*1.8;
 for(const m of glowMats())m.emissiveIntensity=(1-light)*.9;
 cam.position.set(target.x+250*Math.sin(yaw)*Math.cos(pitch),250*Math.sin(pitch),target.z+250*Math.cos(yaw)*Math.cos(pitch));cam.lookAt(target);
 sun.position.set(target.x-12,24,target.z+14);sun.target.position.copy(target);
 if(arrivals.length){const v=new THREE.Group();car(v,0,0,[0xc4553d,0x3f6f9c,0xf2b84b][movers.length%3],-Math.PI/2);v.position.set(72,0,2);scene.add(v);
  movers.push({v,to:Math.max(-7,arrivals.shift()),wait:4});note('A new family is driving in from town');}
 for(const m of [...movers]){const p=m.v.position;
  if(p.x>m.to)p.x=Math.max(m.to,p.x-dt*14*Math.max(speed,.0));else if(speed)m.wait-=dt;
  p.y=height(p.x,p.z)+.1;if(m.wait<0){scene.remove(m.v);movers.splice(movers.indexOf(m),1);}}
 renderer.render(scene,cam);
});
resize();draw();hud();bar();
for(const [t,fn] of [['⟲',()=>yaw-=Math.PI/4],['⟳',()=>yaw+=Math.PI/4],['Tilt',()=>pitch=pitch>1?.35:pitch+.27]]){const b=document.createElement('button');b.textContent=t;b.onclick=fn;$('view').append(b);}

import { classroom, examRoom } from "./publicRooms.js";
import { teaching } from "./sessions.js";
import * as T from "three";
import {miniature} from "./miniatures.js";
import {person,gesture} from "./models.js";
import {indoorAction} from "./dailyLife.js";

const wood=0xad7851, cream=0xe9dec6, ink=0x273a40, leaf=0x48754e;
function furniture(type,night) {
  return miniature("inside/"+type+"/"+night,p=>{
    const box=(...args)=>p("block",...args);
    const home=type==="flat", shop=type==="store", mill=type==="factory";
    const wall=home?0xa0aba0:mill?0x939b98:0xb4c4bc;
    box(ink,0,-.18,0,8.35,.32,5.95);
    for(let i=0;i<18;i++) box(home?(i%2?0xc79466:0xbd895c):0xc2bfb3,0,-.04,(i-8.5)*.32,8,.08,.311);
    box(wall,0,1.42,-2.9,8.3,2.84,.16);
    box(wall,-4.04,1.42,0,.16,2.84,5.84);
    for(const x of [-2.5,0,2.5]) {
      box(ink,x,1.72,-2.79,2.16,1.65,.1);
      box(night?0x233650:0x87bccc,x,1.72,-2.72,2.02,1.49,.04);
      box(cream,x,1.72,-2.67,.065,1.52,.08);
      box(cream,x,1,-2.63,2.25,.095,.29);
      if(night) for(const side of [-1,1])
        box(0x54617a,x+side*.87,1.62,-2.58,.51,2.37,.11);
    }
    box(wood,0,.055,-2.78,8,.11,.15);
    box(wood,-3.91,.055,0,.12,.11,5.72);
    box(ink,0,.012,2.46,1.62,.02,.68);
    for(const z of [-.85,1.72]) {
      p("taper",0xbb704b,-3.49,.26,z,.59,.51,.59);
      for(let j=0;j<5;j++) p("stone",j%2?leaf:0x7b934e,-3.49+.17*Math.sin(j*3),.7+j*.07,z+.15*Math.cos(j),.33,.76,.36,0,0,j%2?.42:-.4);
    }
    if(teaching(type)) return classroom(p,type==="university");
    if(type==="clinic") return examRoom(p);
    if(home) {
      box(0x79645a,0,.015,1.36,5.75,.026,1.3);
      for(const z of [.86,1.85]) box(0xd6b697,0,.034,z,5.56,.015,.045);
      for(const [i,x] of [-2.42,0,2.42].entries()) {
        box(wood,x,.24,-1.12,1.51,.39,2.53);
        box(wood,x,.61,-2.36,1.55,1.16,.13);
        p("soft",cream,x,.49,-1.12,1.44,.22,2.4);
        p("soft",0xfff4db,x,.665,-1.98,1.04,.16,.47);
        if(!night) p("soft",[0x547a80,0xae664e,0x779376][i],x,.65,-.48,1.46,.15,1.21);
      }
      box(wood,3.57,.41,1.76,.74,.82,1.01);
      p("tube",ink,3.57,1.05,1.76,.1,.48,.1);
      p("taper",0xf7c778,3.57,1.39,1.76,.63,.46,.63);
    } else if(shop) {
      for(let i=0;i<3;i++){
        const y=.47+i*.57;
        box(wood,0,y,-2.29,7.24,.12,.62);
        for(let j=0;j<21;j++)
          p(i===1?"tube":"block",[0xae5839,0xe5bd58,0x69885c,0xd9d1b5,0x567488][(i+j)%5],
            (j-10)*.33,y+.23,-2.26,.25,.34,.31);
      }
      box(0x335958,0,.44,.04,5.7,.88,.75);
      box(wood,0,.91,.04,5.84,.09,.85);
      for(const x of [-1.58,0,1.58]){
        box(ink,x+.42,1.11,.03,.46,.35,.16);
        box(0x89bbb1,x+.42,1.11,.121,.38,.26,.02);
        for(let i=0;i<3;i++)p("stone",[0xb4432b,0xdf9a31,0x6c9841][i],x-.32+i*.2,1.08,.15,.22,.25,.21);
      }
    } else for(const x of [-2.32,0,2.32]) {
      for(const dx of [-.83,.83]) box(ink,x+dx,.38,-.91,.09,.76,.84);
      box(mill?0x646b6a:wood,x,.79,-.91,1.95,.11,1.04);
      if(mill) {
        box(0x45626b,x,1.32,-1.21,1.85,.98,.45);
        for(let i=-2;i<=2;i++) p("tube",0xc6c6b9,x+i*.34,.91,-.68,.17,.66,.17,Math.PI/2);
        box(0xd5a343,x,1.34,-.95,1.63,.13,.1);
      } else {
        box(ink,x,1.05,-1.15,.09,.42,.12);
        box(ink,x,1.39,-1.15,1.12,.66,.09);
        box(0x618799,x,1.39,-1.09,1,.54,.035);
        for(let j=0;j<4;j++) box(0xc2e0d8,x-.08,1.54-j*.1,-1.06,.62-j*.07,.034,.02);
        box(ink,x,.87,-.63,.67,.05,.29);
        box(0x42565b,x,.44,.04,.72,.14,.65);
        box(0x42565b,x,.78,.34,.72,.74,.09);
        p("tube",ink,x,.2,.04,.18,.4,.18);
        p("tube",cream,x+.72,.98,-.72,.18,.26,.18);
      }
    }
  });
}

// A single camera and a small pool of figures serve every building.
// The simulation owns arrivals and sales. This view never charges a customer.
export function interiorView() {
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,80);
  cam.position.set(3.9,8.6,13);
  cam.lookAt(0,.92,0);
  const sky=new T.HemisphereLight(0xfff6e6,0xcbc6c0,1.85);
  const sun=new T.DirectionalLight(0xffebcf,1.85);
  const lamp=new T.PointLight(0xffbd6e,7,10);
  sun.position.set(4,8,3); lamp.position.set(3,2,1.7);
  scene.add(sky,sun,lamp);
  let room, key;
  const cast=new Map();
  let teacher,doctor,trace;
  function serviceStaff(type,active,time) {
    if(teacher) teacher.visible=false;
    if(doctor) doctor.visible=trace.visible=false;
    if(!active) return;
    if(teaching(type)){
      if(!teacher){
        teacher=person(47,41,{},"company");
        teacher.scale.multiplyScalar(1.15);
        scene.add(teacher);
      }
      teacher.visible=true;
      teacher.position.set(-1.72+.51*Math.sin(time*.68),0,-1.59);
      teacher.rotation.y=.62+.21*Math.sin(time*.65);
      gesture(teacher,{id:47,activity:"Teaching"},null,time,false);
      teacher.children[6].rotation.z=1.85+.47*Math.sin(time*2);
      teacher.children[3].rotation.y=.38*Math.sin(time);
    } else if(type==="clinic"){
      if(!doctor){
        doctor=person(31,36,{},"clinic");
        doctor.scale.multiplyScalar(1.17);
        trace=miniature("clinicPulse",p=>{
          for(let j=-9;j<=9;j++) {
            const y=[0,.06,.18,-.14,.09][j+2]||0;
            p("block",0x80efaf,2.38+j*.05,1.53+y,.207,.055,.042,.019);
          }
        });
        scene.add(doctor,trace);
      }
      doctor.visible=trace.visible=true;
      trace.position.y=.02*Math.sin(time*5);
      doctor.position.set(.52,0,.47);
      doctor.rotation.y=-1.1;
      gesture(doctor,{id:31,activity:"Working"},null,time,false);
      doctor.children[3].rotation.x=.17+.14*Math.sin(time*1.7);
    }
  }
  const parcels=[-2.32,0,2.32].map((x,i)=>{
    const item=miniature("factoryParcel",p=>{
      p("block",0xb58249,0,0,0,.42,.27,.39);
      p("block",cream,0,.137,0,.09,.012,.39);
      p("block",cream,.1,0,.2,.13,.09,.01);
    });
    item.position.set(x,1.135,-.67);
    scene.add(item);
    return item;
  });
  function frame(building,people,hour,time,aspect,page=0,focus=null) {
    const type=building.type, night=hour>=22 || hour<6;
    const home=type==="flat",shop=type==="store";
    const rows=people.map(p=>({p,action:indoorAction(p,building,hour)})).filter(r=>r.action);
    const staff=shop?rows.filter(r=>r.action==="Serving customers"):[];
    const guests=rows.filter(r=>!staff.includes(r));
    const size=type==="clinic"?1:3;
    const pages=Math.max(1,Math.ceil(Math.max(guests.length,staff.length)/size));
    page=focus?Math.floor(Math.max(0,guests.findIndex(r=>r.p===focus),staff.findIndex(r=>r.p===focus))/size):page%pages;
    const start=page*size;
    const visible=guests.slice(start,start+size).concat(staff.slice(start,start+size));
    serviceStaff(type,visible.length,time);
    if(key!==type+night){
      if(room) scene.remove(room);
      key=type+night;
      room=furniture(type,night);
      scene.add(room);
      scene.background=new T.Color(night?0x101e30:0x253c44);
      sky.intensity=night?0.76:1.88;
      sun.intensity=night?0.22:1.65;
      lamp.visible=night;
    }
    const w=Math.max(5.05,aspect*5.35);
    Object.assign(cam,{left:-w,right:w,top:w/aspect,bottom:-w/aspect});
    cam.updateProjectionMatrix();
    const actorKey=p=>p.local?type+p.id:p;
    for(const [key,item] of cast) if(!visible.some(r=>actorKey(r.p)===key)){
      scene.remove(item.m,item.cover);
      cast.delete(key);
    }
    for(const item of parcels) item.visible=false;
    for(const {p,action} of visible) {
      const worker=staff.some(r=>r.p===p);
      const index=visible.filter(r=>staff.includes(r)===worker).findIndex(r=>r.p===p);
      const x=(index-1)*(shop?1.58:home?2.42:2.32);
      if(action==="On the production line"){
        const item=parcels[index];
        item.visible=true;
        item.position.x=x+1.4*((time*.34+index*.23)%1-.5);
      }
      const prior=cast.get(actorKey(p));
      if(prior && (prior.type!==type || prior.working!==(p.activity==="Working"))) {
        scene.remove(prior.m,prior.cover);
        cast.delete(actorKey(p));
      }
      if(!cast.has(actorKey(p))){
        const m=person(p.id,p.age,p,p.activity==="Working"?type:undefined);
        m.scale.multiplyScalar(1.16);
        const cover=miniature("bedcover"+index,part=>{
          part("soft",[0x547a80,0xae664e,0x779376][index],0,0,0,1.43,.39,1.6);
          part("block",cream,0,.192,-.64,1.31,.027,.11);
        });
        scene.add(m,cover);
        cast.set(actorKey(p),{m,cover,type,working:p.activity==="Working"});
      }
      const {m,cover}=cast.get(actorKey(p));
      const sleep=action==="Sleeping", seated=home || action==="At the desk" || teaching(type) || type==="clinic";
      const breath=.014*Math.sin(time*2.1+p.id);
      const z=home?0.04:shop?(worker?-.79:.98):action==="Applying for work"?1.54:.04;
      const phase=action==="Shopping"?Math.min(1,(p.checkout??1)*3):1;
      m.position.set(x*phase,seated&&!sleep?(home?0.07:-.04):0,z*phase+2.4*(1-phase));
      m.rotation.set(0,home||worker?0:Math.PI,0,"YXZ");
      const checkout=action==="Shopping"?Math.max(0,((p.checkout??1)-1/3)*1.5):undefined;
      gesture(m,{...p,activity:action,checkout,carryBag:false,seat:seated&&!sleep,simple:false,raining:false},null,time,phase<1);
      cover.visible=sleep;
      if(teaching(type)){
        m.position.set(x,.45-.46*m.scale.y,1.01);
        m.userData.pack.visible=false;
        m.children[3].rotation.x=.23+.21*Math.sin(time*.85+p.id);
        m.children[6].rotation.x=-1.07+.11*Math.sin(time*7+p.id);
      } else if(type==="clinic"){
        m.position.set(-.76,.8-.46*m.scale.y,.87);
        m.rotation.y=.86;
        m.children[3].rotation.x=.09*Math.sin(time*2);
      } else if(sleep) {
        m.rotation.set(-Math.PI/2,0,0);
        m.position.set(x,.85+breath,-1.96+1.085*m.scale.y);
        m.userData.eyes.scale.y=.045;
        cover.position.set(x,.86+breath,-.65);
      } else if(action==="At the desk" || worker || action==="On the production line"){
        for(let j=0;j<2;j++){
          m.children[5+j].rotation.x=-1.03+.12*Math.sin(time*9+j*3+p.id);
          m.userData.elbows[j].rotation.x=-.54;
        }
        m.children[3].rotation.x=.18+.07*Math.sin(time*2+p.id);
      }
    }
    return {scene,cam,visible,pages,page};
  }
  return {frame};
}

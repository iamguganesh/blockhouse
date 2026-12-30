import { Group } from "three";
import { height } from "./config.js";
import { miniature } from "./miniatures.js";
import { paymentAt } from "./tolls.js";

function booth(side) {
  const skin=side>0?0xa86b4c:0xcd9264;
  const navy=0x20435a, shirt=0x49829a, brass=0xf6b747;
  const desk=miniature("cashier"+side,p=>{
    const box=(...a)=>p("block",...a);
    box(0x747778,0,0.13,0,0.9,0.13,0.53);
    box(navy,0,0.53,-0.224,0.8,0.7,0.065);
    box(brass,0,0.28,0,0.86,0.16,0.51);
    for(const x of [-0.38,0.38]) {
      box(navy,x,0.79,-0.205,0.055,1.22,0.06);
      box(0x30726f,x,0.47,0,0.07,0.38,0.5);
    }
    box(navy,0,1.41,-0.18,0.86,0.105,0.17);
    box(brass,0,1.48,-0.18,0.9,0.04,0.21);
    box(0x28373d,0,0.54,-0.07,0.35,0.085,0.29);
    for(const x of [-0.075,0.075]) {
      p("soft",navy,x,0.61,0.045,0.127,0.13,0.24);
      p("soft",navy,x,0.49,0.135,0.11,0.22,0.11);
      box(0x201f20,x,0.39,0.17,0.11,0.06,0.16);
    }
    p("soft",shirt,0,0.795,-0.068,0.32,0.347,0.212);
    for(const x of [-0.094,0.094]) box(brass,x,0.81,0.039,0.04,0.276,0.016);
    p("oval",skin,0,1.06,-0.036,0.234,0.258,0.224);
    p("tube",navy,0,1.174,-0.04,0.25,0.093,0.25);
    box(navy,0,1.145,0.086,0.215,0.025,0.128);
    for(const x of [-0.049,0.049]) box(navy,x,1.076,0.064,0.025,0.024,0.018);
    p("soft",shirt,-0.18,0.828,0.044,0.108,0.104,0.28);
    p("oval",skin,-0.18,0.828,0.19,0.088,0.09,0.09);
    box(0x374449,0,0.745,0.228,0.84,0.084,0.17);
    box(0x132c35,-0.278,0.882,0.232,0.159,0.21,0.057);
    box(0x80c2c4,-0.278,0.882,0.201,0.132,0.157,0.011);
    box(0x1b292b,0.16,0.797,0.218,0.26,0.022,0.119);
  });
  const arm=miniature("collect"+side,p=>{
    p("soft",shirt,0,0,0.084,0.11,0.11,0.219);
    p("soft",skin,0,0,0.24,0.088,0.088,0.17);
    p("oval",skin,0,0,0.33,0.112,0.106,0.108);
  });
  arm.position.set(0.179,0.897,-0.019);
  const cash=miniature("rupees",p=>{
    p("block",0xaace84,0,0,0,0.174,0.012,0.092);
    p("block",0x487550,0,0.007,0,0.045,0.006,0.089);
  });
  const light=miniature("paid",p=>p("block",0x61ff96,-0.28,0.895,0.265,0.137,0.093,0.016));
  desk.add(arm,cash,light);
  cash.visible=light.visible=false;
  return {desk,arm,cash,light};
}

export function tollView(scene) {
  const group=new Group();
  scene.add(group);
  const desks=[];
  function rebuild(objects) {
    group.clear();
    desks.length=0;
    for(const road of objects) {
      if(!road.toll?.rate || road.cond===0) continue;
      const c=Math.cos(road.a),s=Math.sin(road.a);
      for(const side of [-1,1]) {
        const boothView=booth(side);
        const {desk}=boothView;
        const u=road.toll.offset+side*0.88,v=side*(road.wide?2.48:1.39);
        const x=road.x+c*u+s*v,z=road.z-s*u+c*v;
        desk.position.set(x,height(x,z),z);
        desk.rotation.y=road.a+(side>0?Math.PI:0);
        group.add(desk);
        desks.push({...boothView,side,gate:road.toll,last:paymentAt(road.toll,side),time:2});
      }
    }
  }
  function update(dt) {
    for(const d of desks) {
      const count=paymentAt(d.gate,d.side);
      if(count!==d.last) { d.last=count; d.time=0; }
      if(d.time>=1.45) continue;
      d.time+=dt;
      const t=Math.min(1,d.time/1.45);
      const reach=Math.sin(Math.PI*Math.min(1,t/0.72));
      d.arm.rotation.x=0.22-0.79*reach;
      d.arm.rotation.y=-0.54*(1-reach);
      d.cash.visible=t>=0.32 && t<0.87;
      d.light.visible=t>=0.32 && t<0.95;
      d.cash.position.set(0.065+0.114*reach,0.828+0.236*reach,0.239+0.12*reach);
      d.cash.rotation.x=d.arm.rotation.x;
    }
  }
  return {rebuild,update};
}

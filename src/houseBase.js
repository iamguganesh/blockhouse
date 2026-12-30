import { box2 } from "./config.js";
import { estatePlan } from "./estates.js";

// Road-facing local coordinates, shared by the model and the paving tool.
export function houseSize(o,w,d) {
  const span=Math.min(w,5.8+((o.style||0)%3)*0.45);
  const depth=Math.min(d,5.4+((o.style||0)%4)*0.38);
  return {span,depth,z:(d-depth)/2};
}
export function cottageSize(w,d) {
  const setback=Math.min(0.31,d*0.16), front=d/2-setback;
  const rear=Math.min(1.12,d*0.2), back=-d/2+rear;
  const length=front-back;
  return {setback,front,rear,back,length,main:Math.min(1.72,length),span:w*0.86};
}

export function houseBase(o) {
  const {w,d}=box2(o);
  if(o.terrace && !o.roomsPerFloor) {
    const depth=Math.min(4.8,d);
    return [[0,d/2-depth*0.538,w*0.98,depth*0.8],
      [-1.47*w/5,d/2-depth*0.072,1.14*w/5,depth*0.144]];
  }
  const plan=o.lotD>=5 && o.lotW>=(o.roomsPerFloor?5:3)
    ? estatePlan(o) : null;
  if(o.roomsPerFloor) return [plan?[plan.x,plan.z,plan.span,plan.depth]:[0,0,w,d]];
  if(w<2) {
    const {front,back,length,main,span}=cottageSize(w,d);
    const base=[[0,front-main/2,span+0.04,main+0.035]];
    if(length>main) base.push([0,back+(length-main)/2,0.79*w,length-main]);
    return base;
  }
  const {x=0,z,span,depth}=plan||houseSize(o,w,d);
  const rect=(u,v,width,deep)=>[x+u*span/5,z+v*depth/5,width*span/5,deep*depth/5];
  if(o.style>=2 && o.style<=6) {
    const base=[rect(0,-0.2,3.94,3.56),rect(-0.82,2.013,0.92,0.894)];
    if(o.style===3 || o.style===6) base.push(rect(1,1.65,1.7,0.45));
    else if(o.style===5) base.push(rect(0,1.94,3.85,0.86));
    return base;
  }
  const base=[rect(0,0,3.76,3.78),rect(-0.89,2.14,0.81,0.6)];
  if(o.style===1) base.push(rect(1.15,1.98,1.35,0.42));
  return base;
}

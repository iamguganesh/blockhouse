import {seasonIndex} from "./climate.js";

export const dripCost=350, dripWater=120;

// Field operations use game time, independent of the camera or frame rate.
export function farmShift(clock){
  if(clock>=6 && clock<10) return "combine";
  if(clock>=11 && clock<16) return "tractor";
  return "parked";
}
export function farmYield(o,day){
  if(!o.connected || !o.cond || o.abandoned) return 0;
  const staff=(o.staff||0)+(o.localStaff||0)+(o.visitingStaff||0);
  const workers=Math.min(o.jobs||0,staff);
  const base=workers*[12,15,18,0,14,8][seasonIndex(day||1)]*(o.level||1);
  // Standard tractor and combine add 25%. Drip adds 20% of that yield.
  return Math.round(base*(o.irrigated?1.5:1.25));
}
export function farmStatus(o,hour){
  if(o.winter) return "Winter · Fields resting until spring";
  if(!o.cond || o.abandoned) return "Field closed";
  if(!o.connected) return "Check road, water and power";
  if(!o.harvest) return "Machines idle · Hire farm workers";
  const shift=farmShift(hour);
  if(shift==="combine") return "Combine harvesting grain";
  if(shift==="tractor") return "Tractor sowing the next crop";
  return hour>=10 && hour<11 ? "Packing produce for local shops" :
    hour>=16 || hour<5 ? "Crop growing · Equipment parked" : "Preparing for harvest";
}

// A continuous turn links the two passes. All coordinates refer to the
// standard 6 × 5 field, which scales and rotates with the actual parcel.
export function fieldPass(progress){
  const radius=.68, leg=2.48, turn=Math.PI*radius;
  const distance=Math.max(0,Math.min(1,progress))*(2*leg+turn);
  const a=Math.min(Math.PI,Math.max(0,(distance-leg)/radius));
  return {
    x:1.48-radius*Math.cos(a),
    z:1.6-Math.min(leg,distance)-radius*Math.sin(a)+Math.max(0,distance-leg-turn),
    yaw:-a,
    left:Math.min(1,distance/leg),
    right:Math.max(0,(distance-leg-turn)/leg)
  };
}

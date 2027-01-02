import {seasonIndex} from "./climate.js";

export const dripCost=350, dripWater=120;

// One field per upgrade level. Drip delivers the same moisture with half the water.
export const summerWater=(farm,drip=farm.drip)=>(drip?240:480)*(farm.level||1);
function moisture(farm){
  return farm.fieldNeed ? Math.min(1,farm.fieldWater/farm.fieldNeed) : 1;
}
export function cropVigor(farm){
  return .3+.7*moisture(farm);
}
export function summerReport(farm){
  const pct=Math.round((1-cropVigor(farm))*100);
  return (farm.drip?"Drip":"Field")+" irrigation · "+Math.round(farm.fieldWater)+
    " / "+farm.fieldNeed+" L/day · "+(pct?"Drought · −"+pct+"% yield":"Water needs met")+
    (pct?"<br>Increase water supply on this road network.":"")+
    (farm.drip?"<br>Drip bonus · +"+Math.round(20*moisture(farm))+"% now · up to 20%":
      "<br>Drip cuts demand to "+summerWater(farm,true)+" L/day and adds up to 20% yield.");
}

// Field operations use game time, independent of the camera or frame rate.
export const cropDays=14;
export function cropDue(o){
  return !o.fieldGrain && o.harvest>0 && o.growingDays===cropDays-1;
}
export function harvestToday(o,day){
  if(o.trade?.day===day && o.trade.stored) return 0;
  return cropDue(o)?(o.growingKg||0)+o.harvest:0;
}
// Sample the actual growing conditions once at the morning market.
// Cold or unstaffed days leave the standing crop intact.
export function advanceField(o){
  if(!o.harvest || o.fieldGrain) return;
  if(cropDue(o)){
    o.growingDays=0;
    o.growingKg=0;
  }else{
    o.growingDays=(o.growingDays||0)+1;
    o.growingKg=(o.growingKg||0)+o.harvest;
  }
}
export function cropReport(o){
  const days=o.growingDays||0;
  const estimate=(o.growingKg||0)+(cropDays-days)*(o.harvest||0);
  return "<small>Growth · "+days+"/"+cropDays+" days · "+
    (o.harvest?"Est. "+estimate+" kg at harvest":"Paused · "+(o.growingKg||0)+" kg grown")+
    '<progress style="display:block;width:100%;accent-color:#197b62" max="'+cropDays+'" value="'+days+'"></progress></small>';
}
export function farmShift(clock,o){
  if(!o.harvest) return "parked";
  if(cropDue(o) && clock>=6 && clock<10) return "combine";
  if(!o.growingDays && clock>=11 && clock<16) return "tractor";
  return "parked";
}
export function farmYield(o,day){
  if(o.fieldGrain || !o.connected || !o.cond || o.abandoned) return 0;
  const staff=(o.staff||0)+(o.localStaff||0)+(o.visitingStaff||0);
  const workers=Math.min(o.jobs||0,staff);
  const season=seasonIndex(day||1);
  const base=workers*[12,15,18,0,14,8][season]*(o.level||1);
  if(season===1){
    const bonus=o.drip && o.fieldNeed ? .2*moisture(o) : 0;
    return Math.round(base*1.25*cropVigor(o)*(1+bonus));
  }
  // Standard tractor and combine add 25%. Drip adds 20% of that yield.
  return Math.round(base*(o.irrigated?1.5:1.25));
}
export function farmStatus(o,hour){
  if(o.fieldGrain) return "Harvest waiting · Sowing paused";
  if(o.winter) return "Winter · Fields resting until spring";
  if(!o.cond || o.abandoned) return "Field closed";
  if(!o.connected) return "Check road, water and power";
  if(!o.harvest) return "Machines idle · Hire farm workers";
  const shift=farmShift(hour,o);
  if(shift==="combine") return "Combine harvesting grain";
  if(shift==="tractor") return "Tractor sowing the next crop";
  if(cropDue(o)) return "Ripe · Combine runs 06:00–10:00";
  return o.growingDays?"Crop growing":"Preparing the seedbed";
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

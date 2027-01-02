// Stored grain is measured in whole kg. The silo shares the farm parcel.
export const siloCost=600;
export const capacity=farm=>(farm.largeSilo?3600:600)*(farm.level||1);
export const stocked=farm=>Math.max(0,Math.floor(farm.grain||0));
export const staffed=farm=>farm.connected && farm.cond && !farm.abandoned &&
  (farm.staff||0)+(farm.localStaff||0)+(farm.visitingStaff||0)>0;
export const reserve=farm=>farm.holdGrain?capacity(farm):farm.sellAll?0:capacity(farm)/5;
export const lotForSale=farm=>staffed(farm)?Math.min(300,Math.max(0,stocked(farm)-reserve(farm))):0;
export function available(farm,day){
  if(!staffed(farm)) return 0;
  const fresh=farm.trade?.day===day && farm.trade.stored ? 0 : farm.harvest||0;
  return Math.min(capacity(farm),stocked(farm)+fresh);
}
export function granaryReport(farm,day){
  const total=capacity(farm),kg=stocked(farm);
  const trade=farm.trade?.day===day?farm.trade:null;
  return '<small><b>Grain storage · '+kg+' / '+total+' kg</b>'+
    '<progress style="display:block;width:100%;accent-color:#197b62" max="'+total+'" value="'+kg+'"></progress>'+
    (farm.holdGrain?"Local shops only":"Export reserve · "+reserve(farm)+" kg")+
    (trade?.overflow?" · "+trade.overflow+" kg lost to overflow":"")+
    (kg===total?" · Storage full":"")+"</small>";
}

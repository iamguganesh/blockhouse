import {harvestToday} from "./farming.js";
// Stored grain is measured in whole kg. The silo shares the farm parcel.
export const siloCost=600;
export const capacity=farm=>(farm.largeSilo?3600:600)*(farm.level||1);
export const stocked=farm=>Math.max(0,Math.floor(farm.grain||0));
export const staffed=farm=>farm.connected && farm.cond && !farm.abandoned &&
  (farm.staff||0)+(farm.localStaff||0)+(farm.visitingStaff||0)>0;
export const reserve=farm=>farm.holdGrain?capacity(farm):farm.sellAll?0:capacity(farm)/5;
export function buyerOrder(farm,day){
  const index=(day+Math.abs(Math.round(farm.x*7+farm.z*11)))%4;
  return {name:["Bakery","Grocer","Restaurant","Hotel"][index],kg:40+20*index,rate:25};
}
export function lotForSale(farm,day){
  if(!staffed(farm) || farm.shipment) return 0;
  const kg=Math.min(buyerOrder(farm,day).kg,stocked(farm)-reserve(farm));
  return kg>=40?kg:0;
}
export function exportOffer(farm,day){
  const index=(day+Math.abs(Math.round(farm.x*13+farm.z)))%3;
  const kg=[200,250,300][index],rate=[66,68,70][index];
  return {day,kg,rate,gross:kg*rate,truck:450+kg*2,handling:kg,hours:[4,3,2][index]};
}
export function invoice(order,now){
  const lateHours=Math.ceil(Math.max(0,now-order.due));
  const penalty=Math.min(order.gross*.4,lateHours*500);
  return {...order,lateHours,penalty,net:order.gross-order.truck-order.handling-penalty};
}
export function available(farm,day){
  if(!staffed(farm)) return 0;
  return Math.max(0,Math.min(capacity(farm),stocked(farm)+harvestToday(farm,day))-(farm.shipment?.kg||0));
}
export function granaryReport(farm,day){
  const total=capacity(farm),kg=stocked(farm);
  const trade=farm.trade?.day===day?farm.trade:null;
  return '<small><b>Grain storage · '+kg+' / '+total+' kg</b>'+
    '<progress style="display:block;width:100%;accent-color:#197b62" max="'+total+'" value="'+kg+'"></progress>'+
    (farm.holdGrain?"Local shops only":"Pickup reserve · "+reserve(farm)+" kg")+
    (farm.shipment?" · "+farm.shipment.kg+" kg committed":"")+
    (trade?.overflow?" · "+trade.overflow+" kg lost to overflow":"")+
    (kg===total?" · Storage full":"")+"</small>";
}

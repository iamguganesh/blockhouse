// Only a working granary may sell grain. Field loads survive outages and saves.
export const siloCost=600;
export const capacity=farm=>farm.type==="granary"?(farm.largeSilo?3600:600)*(farm.level||1):0;
export const stocked=farm=>Math.max(0,Math.floor(farm.grain||0));
export const operational=o=>o.type==="granary" && o.connected && o.cond && !o.abandoned;
export function localStores(farm,objects){
  if(farm.marketId==null) return [];
  const distance=d=>(farm.x-d.x)**2+(farm.z-d.z)**2;
  return objects.filter(d=>operational(d) && d.marketId===farm.marketId)
    .sort((a,b)=>distance(a)-distance(b));
}
export function unload(objects){
  const districts=new Map();
  for(const o of objects){
    if(!operational(o) || o.marketId==null || stocked(o)>=capacity(o)) continue;
    if(!districts.has(o.marketId)) districts.set(o.marketId,[]);
    districts.get(o.marketId).push(o);
  }
  if(!districts.size) return;
  for(const f of objects){
    if(f.type!=="farm" || !f.fieldGrain || !f.roadConnected || !f.cond || f.abandoned) continue;
    for(const depot of localStores(f,districts.get(f.marketId)||[])){
      if(!f.fieldGrain) break;
      const kg=Math.min(f.fieldGrain,capacity(depot)-stocked(depot));
      depot.grain=stocked(depot)+kg;
      f.fieldGrain-=kg;
    }
  }
}

// Previous saves used implicit on-farm barns. Release outstanding reservations
// and leave unsold sacks on the original field until a depot is built.
export function migrateStorage(town){
  const farms=new Set();
  for(const o of town.objects||[]){
    if(o.type!=="farm") continue;
    farms.add(o.id);
    if(o.largeSilo) town.money+=siloCost;
    if(o.grain) o.fieldGrain=(o.fieldGrain||0)+stocked(o);
    delete o.grain;
    delete o.largeSilo;
    delete o.shipment;
  }
  if(town.trips) town.trips=town.trips.filter(t=>
    !(farms.has(t.mill) && (t.grainBuyer || t.grainExport)));
}
export const reserve=farm=>farm.holdGrain?capacity(farm):farm.sellAll?0:capacity(farm)/5;
export function buyerOrder(farm,day){
  const index=(day+Math.abs(Math.round(farm.x*7+farm.z*11)))%4;
  return {name:["Bakery","Grocer","Restaurant","Hotel"][index],kg:40+20*index,rate:25};
}
export function lotForSale(farm,day){
  if(!operational(farm) || farm.shipment) return 0;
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
export function available(depot){
  return operational(depot)?Math.max(0,stocked(depot)-(depot.shipment?.kg||0)):0;
}
export function granaryReport(farm,day){
  const total=capacity(farm),kg=stocked(farm);

  return '<small><b>Grain storage · '+kg+' / '+total+' kg</b>'+
    '<progress style="display:block;width:100%;accent-color:#197b62" max="'+total+'" value="'+kg+'"></progress>'+
    (farm.holdGrain?"Local shops only":"Pickup reserve · "+reserve(farm)+" kg")+
    (farm.shipment?" · "+farm.shipment.kg+" kg committed":"")+

    (kg===total?" · Storage full":"")+"</small>";
}

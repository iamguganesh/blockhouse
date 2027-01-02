import {seasonIndex} from "./climate.js";
// Road circuits are also the underground catchments. Only circuits linked
// to the highway can pump wastewater to the regional works outside town.
const networks = new WeakMap();
export const odorRadius = 8;
export function pumpExposure(site, pump) {
  const distance = Math.hypot(site.x-pump.x,site.z-pump.z);
  return Math.ceil(16*Math.max(0,1-distance/odorRadius));
}
export function pumpBuffer(objects,pump) {
  const nearby = objects.filter(o => (o.units || o.serviceDemand) && pumpExposure(o,pump));
  const homes = nearby.filter(o => o.units).length;
  return "Odour within " + odorRadius + " m when pumping · " +
    (nearby.length ? homes+" residential and "+(nearby.length-homes)+" business lots at risk" :
      "No nearby homes or businesses");
}
export const pumpRate = 36000;
export function sewage(s, advance=false) {
  const monsoon=seasonIndex(s.day)===4;
  const groups=new Map();
  const total={discharge:0, stored:0, load:0, exported:0, capacity:0, backlog:0, runoff:0, affected:0};
  function district(id) {
    if(!groups.has(id)) groups.set(id,{sources:[],stations:[],capacity:0,load:0,runoff:0});
    return groups.get(id);
  }
  for (const o of s.objects) {
    if (o.type==="sewer") {
      o.capacity=o.cond && o.drainId!=null ? Math.round(pumpRate*(o.level||1)*(o.funding??1)) : 0;
      o.used=0;
      const area=district(o.drainId);
      area.capacity+=o.capacity;
      area.stations.push(o);
    } else if (o.type==="road" && o.drainId!=null && s.weather==="Rain") {
      district(o.drainId).runoff+=o.len*(o.wide?80:44)*(monsoon?3:1);
    } else if (o.units || o.serviceDemand) {
      const area=district(o.marketId);
      const flow=o.units ? (o.population||0)*96 :
        o.connected && o.cond && !o.abandoned ? Math.round(o.serviceDemand.water*0.75) : 0;
      o.effluent=flow;
      area.load+=flow+24*(o.backlog||0);
      area.sources.push(o);
    }
  }
  for (const area of groups.values()) {
    const {load,capacity,runoff}=area;
    const rate=Math.min(1,capacity/(load+runoff||1));
    let remaining=Math.min(load+runoff,capacity);
    total.exported+=remaining;
    total.capacity+=capacity;
    total.runoff+=runoff;
    total.load+=runoff;
    for(const station of area.stations) {
      station.used=Math.min(station.capacity,remaining);
      remaining-=station.used;
    }
    for(const o of area.sources) {
      const flow=o.effluent;
      if (advance) o.backlog=Math.min(3*Math.max(flow,96),
        ((o.backlog||0)+flow/24)*(1-rate));
      total.stored += o.pickupTank || 0;
      o.sewerCoverage=rate;
      total.load+=flow;
      total.backlog+=o.backlog||0;

      // Several hours of storage buffer short storms. A full day's backup
      // costs 12 points, with a ceiling to allow neighbourhood recovery.
      o.backupOdor=Math.min(20,Math.floor(12*(o.backlog||0)/Math.max(flow,96)));
    }
  }
  // Airborne odour crosses district boundaries, unlike the underground pipes.
  const pumps = s.objects.filter(o => o.type==="sewer" && o.used>0);
  total.nearPump=0;
  for (const {sources} of groups.values()) for (const o of sources) {
    o.pumpOdor=0;
    for (const p of pumps) o.pumpOdor=Math.max(o.pumpOdor,pumpExposure(o,p));
    o.odor=Math.min(30,o.pumpOdor+o.backupOdor);
    if (o.baseLandValue != null)
      o.landValue=Math.max(0.6,o.baseLandValue-o.pumpOdor/100);
    if (o.pumpOdor) total.nearPump+=o.population||0;
    if (o.odor) total.affected+=o.population||0;
  }
  for (const road of s.objects) if (road.type === "road") {
    const area = road.drainId != null && groups.get(road.drainId);
    road.drainRate = area && road.cond !== 0 && area.capacity ?
      Math.min(1,area.capacity / Math.max(1,area.load+area.runoff)) : 0;
    if (advance && !road.highway && !road.bridge) {
      const rain = s.weather!=="Rain" ? -1 : road.drainRate===1 ? -1 :
        (monsoon?1.5:1)*(1-road.drainRate);
      road.ponding = Math.max(0,Math.min(4,(road.ponding||0)+rain));
      road.flooded = road.ponding>=2;
    }
  }
  networks.set(s, groups);
  s.sewage=total;
  return total;
}

const liters = value => Math.round(value).toLocaleString("en-IN");

// Read the very same catchment totals used for the last simulation update.
// Moving a pump inside its own network must not count its capacity twice.
export function pumpReport(s, pump, districtId, preview = false) {
  if (districtId == null) return {
    title: "No sewer connection",
    detail: "Place within 7 m of a local road connected to the highway. The highway alone cannot serve a pump.",
  };
  if (pump.cond === 0) return {title:"Out of service", detail:"Repair this pump to restore service."};
  const area = networks.get(s)?.get(districtId);
  const sources = area?.sources || [];
  const residents = sources.reduce((sum,o) => sum + (o.population || 0), 0);
  const backlog = sources.reduce((sum,o) => sum + (o.backlog || 0), 0);
  const load = (area?.load || 0) + (area?.runoff || 0);
  const capacity = preview ? Math.round(pumpRate*(pump.level || 1)*(pump.funding ?? 1)) : pump.capacity;
  const others = (area?.stations || []).filter(o => o !== (pump.original || pump))
    .reduce((sum,o) => sum + o.capacity, 0);
  const used = preview ? Math.min(capacity, Math.max(0,load-others)) : pump.used;
  const title = !load ? "Connected · No wastewater yet" :
    !used ? "Connected · Standby" : load > capacity + others ? "Network overloaded" :
    backlog ? "Clearing backed-up sewage" : "Pumping out of town";
  const advice = !load ? "Occupied homes, working businesses and rain generate flow." :
    load > capacity + others ? "Extend a pump or add capacity on these streets." :
    !used ? "Other pumps already handle the flow." :
    backlog ? "Storage updates each game hour. Clearing it reduces odour." :
    "Wastewater leaves town automatically through buried pipes.";
  return {title, detail:
    (preview ? "Estimated extra flow " : "This pump ") + liters(used) + " / " +
    liters(capacity) + " L/day · " + residents + " residents on this network · " +
    liters(backlog) + " L backed up. " + advice};
}

// Explain the same two penalties used by the roof icon and satisfaction.
export function smellCauses(s,o){
  const causes=[];
  if(o.pumpOdor){
    let source,distance=odorRadius;
    for(const p of s.objects){
      if(p.type!=="sewer" || !p.used) continue;
      const d=Math.hypot(o.x-p.x,o.z-p.z);
      if(d<distance){source=p;distance=d;}
    }
    causes.push({title:"Pump smell",source,fix:(source?"Pump "+distance.toFixed(1)+" m away. ":"")+
      "Move the pump at least "+odorRadius+" m from buildings."});
  }
  if(o.backupOdor){
    const area=networks.get(s)?.get(o.marketId);
    const water=Math.ceil(o.backlog||0).toLocaleString("en-IN");
    const fix=o.marketId==null?"Connect this street to the highway.":
      !area?.capacity?"Connect a working sewage pump to this road network.":
      o.sewerCoverage>=1?"Pumping has caught up. Allow time for the backlog to drain.":
      area.runoff && area.capacity>=area.load?"Rain is filling the drains. Add storm capacity with another pump.":
      "Add or upgrade a sewage pump on this road network.";
    causes.push({title:"Sewage backup",fix:water+" L waiting. "+fix});
  }
  return causes;
}

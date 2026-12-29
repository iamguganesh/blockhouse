// Road circuits are also the underground catchments. Only circuits linked
// to the highway can pump wastewater to the regional works outside town.
export const pumpRate = 36000;
export function sewage(s, advance=false) {
  const groups=new Map();
  const total={load:0, exported:0, capacity:0, backlog:0, runoff:0, affected:0};
  function district(id) {
    if(!groups.has(id)) groups.set(id,{sources:[],stations:[],capacity:0,load:0,runoff:0});
    return groups.get(id);
  }
  for (const o of s.objects) {
    if (o.type==="sewer") {
      o.capacity=o.cond && o.drainId!=null ? Math.round(pumpRate*(o.level||1)*(o.funding||1)) : 0;
      o.used=0;
      const area=district(o.drainId);
      area.capacity+=o.capacity;
      area.stations.push(o);
    } else if (o.type==="road" && o.drainId!=null && s.weather==="Rain") {
      district(o.drainId).runoff+=o.len*(o.wide?80:44);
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
      o.sewerCoverage=rate;
      total.load+=flow;
      total.backlog+=o.backlog||0;
      if (!o.units) continue;
      // Several hours of storage buffer short storms. A full day's backup
      // costs 12 points, with a ceiling to allow neighbourhood recovery.
      o.odor=Math.min(20,Math.floor(12*(o.backlog||0)/Math.max(flow,96)));
      if(o.odor) total.affected+=o.population||0;
    }
  }
  s.sewage=total;
  return total;
}

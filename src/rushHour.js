// Demand changes before the shifts, since it takes time to reach town.
const demand=[.21,.18,.16,.16,.19,.30,.56,.9,1,.81,.56,.51,.59,.55,.48,.61,.86,1,.92,.71,.54,.43,.35,.27];
export const fleetLimit=192;
export function trafficDemand(clock,population=0){
  const h=Math.floor(clock)%24;
  const flow=demand[h]+(demand[(h+1)%24]-demand[h])*(clock%1);
  const growth=Math.min(1,population/800);
  return {
    target:4*Math.round((38+10*growth)*flow),
    interval:(3.2-1.5*growth)/flow,
    peak:h>=7 && h<10?"Morning rush":h>=16 && h<20?"Evening rush":"",
  };
}

// Change traffic only at the two ends of the regional road. Never remove a
// vehicle on a ramp, in town, or in the middle of a passing manoeuvre.
export function regionalFlow(h,cars,target,spares){
  if(cars.length===target) return;
  const edge=h.len/2;
  if(cars.length>target){
    for(let i=cars.length-1;i>=0 && cars.length>target;i--){
      const c=cars[i];
      if(c.route || c.shift || (c.x-h.x)*c.side<edge-3) continue;
      spares.push(c.id);
      cars.splice(i,1);
    }
    return;
  }
  for(let lane=0;lane<4 && spares.length && cars.length<target;lane++){
    const side=lane%2?1:-1, outer=lane>=2;
    if(cars.some(c=>c.side===side && (c.lane===lane || c.shift?.target===lane) &&
      Math.abs(c.x-h.x)>edge-6)) continue;
    const id=spares.pop();
    cars.push({id,lane,side,outer,truck:outer && id%5===0,
      x:h.x-side*edge,z:h.z+side*(outer?1.94:.73),angle:side*Math.PI/2,v:6});
  }
}

// Assign representative local households to staffed sites once per shift.
// Interleave blocks before giving a second trip to a large apartment building.
export function shiftRoster(objects){
  const jobs=new Map(),homes=[];
  for(const o of objects){
    if(!o.connected || o.abandoned || o.cond===0) continue;
    if(o.localStaff>0){
      if(!jobs.has(o.marketId)) jobs.set(o.marketId,[]);
      jobs.get(o.marketId).push({site:o,left:o.localStaff});
    }
    if(o.population && o.units){
      const locals=o.units.reduce((n,u)=>n+(u.locals||0),0);
      if(locals) homes.push({home:o,count:Math.min(4,Math.ceil(locals/5))});
    }
  }
  const trips=[];
  for(let rank=0;rank<4;rank++) for(const {home,count} of homes){
    if(rank>=count) continue;
    const available=jobs.get(home.marketId);
    if(!available?.length) continue;
    const slot=available[0];
    slot.left--;
    if(!slot.left) available.shift();
    const i=trips.length;
    trips.push({home,work:slot.site,rank,offset:i===0?0:((i*37)%101)/50});
  }
  return trips;
}

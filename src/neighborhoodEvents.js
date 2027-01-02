// Street-level activities share a site across routing, rendering and alerts.
// Store IDs and road-local offsets so saves never contain scene objects.
export const activities={produce:"Collecting fresh produce",cleanup:"Helping clean the street"};
export const urgentKinds=["drain","pothole","outage","works"];
export const rushCost=90;
export function rush(s,expected,pay){
  const e=s.streetEvent,now=s.day*24+Math.floor(s.clock);
  if(!e || e!==expected || !urgentKinds.includes(e.kind) || e.end<=now+1 ||
    e.expedited || !pay(rushCost)) return false;
  e.end=now+1;
  e.expedited=true;
  return true;
}
export function site(road,e){
  if(e.along==null) return road;
  return {...road,x:road.x+Math.cos(road.a)*e.along,z:road.z-Math.sin(road.a)*e.along,
    a:road.a+(e.side<0?Math.PI:0),len:6};
}
export function localEvent(s,roads,seed,now){
  const hour=now%24;
  const recent=k=>s.day-(s.lastLocal?.[k]??-10)<4;
  const rain=s.weather==="Rain";
  const kind=rain && !recent("drain") ? "drain" :
    !rain && s.weather!=="Snow" && hour===16 && !recent("produce") ? "produce" :
    !rain && hour===9 && !recent("cleanup") ? "cleanup" :
    hour===7 && !recent("pothole") ? "pothole" : null;
  if(!kind || !roads.length) return;
  let source,road;
  if(kind==="cleanup" || kind==="produce"){
    const byId=new Map(roads.map(r=>[r.id,r]));
    const options=s.objects.filter(o=>kind==="cleanup"
      ? o.type==="bin" && o.waste>=15*(o.level||1) && byId.has(o.street)
      : o.type==="granary" && o.cond && o.connected && o.grain>0 && !o.shipment && !o.holdGrain && byId.has(o.storageStreet??o.roadId));
    if(!options.length) return;
    source=options[seed%options.length];
    road=byId.get(source.street??source.storageStreet??source.roadId);
  }else{
    const options=roads.filter(r=>kind==="drain" ? r.flooded || r.load>=50 :
      r.cond<70 && r.load>=80);
    if(!options.length) return;
    road=options[seed%options.length];
  }
  const dx=(source||road).x-road.x,dz=(source||road).z-road.z;
  const limit=road.len/2-2;
  const along=Math.max(-limit,Math.min(limit,dx*Math.cos(road.a)-dz*Math.sin(road.a)));
  const side=dx*Math.sin(road.a)+dz*Math.cos(road.a)<0?-1:1;
  const e={kind,road:road.id,source:source?.id,along,side,start:now,
    end:now+({drain:3,pothole:4,cleanup:3,produce:3})[kind],visitors:0};
  // Keep stalls, cones and volunteers clear of junctions. Search along
  // the selected road only, once at event creation.
  const safe=[0,3,-3,6,-6].find(offset=>{
    if(Math.abs(along+offset)>limit) return false;
    const p=site(road,{...e,along:along+offset});
    return !s.objects.some(r=>{
      if(r===road || r.type!=="road") return false;
      const x=p.x-r.x,z=p.z-r.z,c=Math.cos(r.a),sn=Math.sin(r.a);
      return Math.abs(x*c-z*sn)<r.len/2+2 && Math.abs(x*sn+z*c)<(r.wide||r.highway?5:3.6);
    });
  });
  if(safe===undefined) return;
  e.along+=safe;
  if(kind==="produce") e.baskets=Math.min(8,Math.floor(source.grain));
  (s.lastLocal??={})[kind]=s.day;
  return e;
}
export function joinActivity(s,p,road){
  const e=s.streetEvent;
  if(!e || !activities[e.kind] || p.plan!==activities[e.kind] || e.road!==road.id ||
    s.day*24+s.clock>=e.end || p.lastActivity===e.start) return;
  if(e.kind==="produce"){
    if(e.visitors>=e.baskets) return;
    const farm=s.objects.find(o=>o.id===e.source);
    if(!farm?.grain || farm.shipment || farm.holdGrain) return;
    farm.grain--;
    p.snack=s.day;
  }
  e.visitors++;
  p.lastActivity=e.start;
  p.mood=Math.min(20,(p.mood||0)+3);
}
export function finishLocal(s,e,road){
  switch(e.kind){
    case "drain": return "Drain cleared · Traffic speed restored";
    case "pothole":
      if(road.cond) road.cond=Math.min(100,road.cond+18);
      return "Pothole patched · Crew finished";
    case "produce": return "Farm stand closed · "+e.visitors+" baskets shared";
    case "cleanup":{
      const bin=s.objects.find(o=>o.id===e.source);
      const kg=Math.min(bin?.waste||0,4+e.visitors*3);
      if(kg){bin.waste-=kg;bin.collected=s.day;}
      return "Street cleanup · "+e.visitors+" volunteers · "+kg+" kg removed";
    }
  }
}

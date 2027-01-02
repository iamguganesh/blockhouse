import {site,localEvent,finishLocal} from "./neighborhoodEvents.js";
import {local,contains,facility} from "./life.js";
import {project,dist} from "./roads.js";
import {nearby} from "./nearby.js";
import {box2} from "./config.js";

const streets=objects=>objects.filter(o=>o.type==="road" && !o.highway && !o.controlled && !o.ring && !o.bridge && !o.tunnel && o.len>0);
// Joined pieces of a straight road share a bin, even if drawn in several strokes.
function groups(roads){
  const parent=new Map(roads.map(r=>[r,r]));
  function root(r){
    if(parent.get(r)!==r) parent.set(r,root(parent.get(r)));
    return parent.get(r);
  }
  const ends=new Map();
  for(const r of roads) for(const sign of [-1,1]){
    const p=local(r,sign*r.len/2,0);
    const key=Math.round(p.x*10)+","+Math.round(p.z*10);
    const bucket=ends.get(key)||[];
    for(const other of bucket)
      if(Math.abs(Math.cos(other.a-r.a))>.98) parent.set(root(r),root(other));
    bucket.push(r);
    ends.set(key,bucket);
  }
  const result=new Map();
  for(const r of roads){
    const first=root(r);
    if(!result.has(first)) result.set(first,[]);
    result.get(first).push(r);
  }
  return [...result.values()];
}
export function curbBins(s){
  const old=s.objects.filter(o=>o.type==="bin");
  const lots=s.objects.filter(o=>o.type!=="bin");
  const near=nearby(lots,o=>{
    const {w,d}=box2(o),radius=Math.hypot(w,d)/2+2;
    return {x:o.x,z:o.z,rx:radius,rz:radius};
  });
  const bins=[],used=new Set();
  const previous=new Map(old.map(b=>[b.street,b]));
  for(const group of groups(streets(lots))){
    const r=group.reduce((a,b)=>a.len>=b.len?a:b);
    let spot;
    for(const fraction of [.22,-.22,.37,-.37,.12,-.12,.45,-.45,0]){
      for(const side of [1,-1]){
        const p=local(r,r.len*fraction,side*(r.wide?2.44:1.36));
        if(near(p).some(o=>o!==r && (contains(o,p,.42) ||
          (o.units && dist(facility(o).entrance,p)<.9)))) continue;
        if(bins.some(b=>dist(b,p)<14)) continue;
        spot={...p,a:r.a+(side===1?Math.PI:0)};
        break;
      }
      if(spot) break;
    }
    if(!spot) continue; // no safe curb on a short junction stub
    const b=previous.get(r.id)||{id:"curb-"+r.id,type:"bin",level:1,waste:0};
    Object.assign(b,spot,{cond:100,street:r.id,fixed:true});
    used.add(b);
    bins.push(b);
  }
  // Preserve uncollected rubbish when roads are joined or legacy bins retire.
  for(const b of old) if(!used.has(b) && b.waste){
    const next=bins.reduce((a,t)=>!a || dist(t,b)<dist(a,b)?t:a,null);
    if(next) next.waste=(next.waste||0)+b.waste;
    else s.pendingLitter=(s.pendingLitter||0)+b.waste;
  }
  if(bins.length && s.pendingLitter){bins[0].waste+=s.pendingLitter;delete s.pendingLitter;}
  s.objects=[...lots,...bins];
}
export const eventNames={drain:"Blocked drain",pothole:"Pothole repair",cleanup:"Street cleanup",produce:"Farm giveaway",outage:"Power cut",works:"Road closed for repairs",fair:"Street gathering",theft:"Theft reported"};
export function streetEvent(s){
  const e=s.streetEvent;
  if(!e || s.day*24+s.clock>=e.end) return;
  const road=s.objects.find(o=>o.id===e.road);
  if(road) return {...e,road:site(road,e)};
}
export function streetHour(s){
  const now=s.day*24+Math.floor(s.clock);
  const e=s.streetEvent;
  if(e && (!s.objects.some(o=>o.id===e.road) ||
    (e.source && !s.objects.some(o=>o.id===e.source)))){
    delete s.streetEvent;
    return "Street event ended · Site removed";
  }
  if(e && now>=e.end){
    const road=s.objects.find(o=>o.id===e.road);
    delete s.streetEvent;
    if(!road) return;
    if(e.kind==="works") road.cond=Math.min(100,(road.cond||0)+15);
    const result=finishLocal(s,e,road) ?? {works:"Repairs complete · Street reopened",outage:"Power restored",
      fair:"Street gathering finished",theft:e.officer?"Police investigation complete":"Theft unresolved · No security patrol"}[e.kind];
    const {x,z}=site(road,e);
    s.streetLog={result,day:s.day,road:road.id,x,z};
    s.streetHistory=[s.streetLog,...(s.streetHistory||[])].slice(0,5);
    return result;
  }
  if(e || s.day<2 || s.streetDay===s.day) return;
  // After the first four events, vary the schedule and leave quiet days.
  // Derive it from the date so loading a save cannot reroll the event.
  const seed=Math.imul(s.day,0x9e3779b1)>>>0;
  if(s.day>5 && seed%5===0) return;
  const index=s.day<=5 ? s.day-2 : (seed>>>12)%4;
  const [kind,start]=[["outage",18],["works",10],["fair",16],["theft",20]][index];
  const hour=start+(s.day<=5 ? 0 : (seed>>>18)%5-2);
  const h=Math.floor(s.clock);
  if(h!==hour && (s.day<=5 || (s.weather!=="Rain" && ![7,9,16].includes(h)))) return;
  const roads=streets(s.objects).filter(r=>r.cond && r.len>=7);
  if(s.day>5){
    const event=localEvent(s,roads,seed,now);
    if(event){
      s.streetDay=s.day;
      s.streetEvent=event;
      return eventNames[event.kind];
    }
  }
  if(h!==hour) return;
  const buildings=s.objects.filter(o=>o.units || o.type==="store" || o.type==="company");
  const candidates=roads.filter(r=> (kind!=="works" || !roads.some(q=>q!==r && contains(q,r,1))) &&
    buildings.some(o=>
    (o.roadId?o.roadId===r.id:dist(project(r,o),o)<6)));
  if(!candidates.length) return;
  const road=candidates[(s.day*7+Math.floor(s.day/4))%candidates.length];
  const police=kind==="theft" && s.objects.find(o=>o.type==="security" && o.cond>0);
  s.streetDay=s.day;
  const duration=kind==="works" ? 3+Math.min(3,Math.floor(road.len/22)) :
    kind==="outage" ? 4+Math.min(2,Math.floor(road.len/30)) : 2;
  s.streetEvent={kind,road:road.id,start:now,end:now+duration,officer:police?.id};
  if(kind==="theft") s.money-=police?15:60;
  return eventNames[kind]+(police?" · Police investigating":"");
}
export function closureGap(road,p,dx,dz){
  if(!road || p.onRamp || p.lift>.5) return Infinity;
  const x=road.x-p.x,z=road.z-p.z;
  const d=x*dx+z*dz;
  if(d<.5 || d>14 || Math.abs(x*dz-z*dx)>(road.wide?2.7:1.6) ||
    Math.abs(dx*Math.cos(road.a)-dz*Math.sin(road.a))<.92) return Infinity;
  return Math.max(0,d-(p.truck||p.kind||p.mode?2.6:1.85));
}

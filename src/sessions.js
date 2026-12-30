import { attend, remember } from "./stories.js";
import { receipt } from "./commerce.js";

export const sessionFee = 25;
export const teaching = type => type==="school" || type==="university";
export const sessionType = b => teaching(b.type) ? "Tutoring" : "Evening checkup";
export const sessionHour = b => teaching(b.type) ? 16 : 18;
export const clinicRange = b => b.level>=3 ? 42 : 22;
export function sessionState(s,b) {
  if(!b.session) return "None";
  const elapsed=(s.day-b.session.day)*24+s.clock-sessionHour(b);
  return elapsed<0 ? "Scheduled" : elapsed<2 ? "Open" : "Ended";
}
export function sessionCandidates(s,b) {
  if(!b.cond || !(teaching(b.type)||b.type==="clinic")) return [];
  const day=s.day+Number(s.clock>=sessionHour(b));
  const taken=new Set(s.objects.flatMap(o=>o.session?.day===day ? o.session.ids : []));
  const candidates=[];
  for(const home of s.objects) {
    if(!home.units || (b.type==="clinic" &&
        Math.hypot(home.x-b.x,home.z-b.z)>clinicRange(b))) continue;
    for(const unit of home.units) for(const p of unit.family||[]) {
      if(p.movingIn || taken.has(p.id)) continue;
      if(teaching(b.type) ? p.campus===b.id : p.age>=6 && p.health<100)
        candidates.push(p);
    }
  }
  const rank=p=>b.type==="clinic"?p.health:(b.type==="school"?p.classes:p.lectures)||0;
  return candidates.sort((a,c)=>rank(a)-rank(c) || a.id-c.id).slice(0,3);
}
export function scheduleSession(s,b) {
  if(!["Ended","None"].includes(sessionState(s,b))) return false;
  const ids=sessionCandidates(s,b).map(p=>p.id);
  if(!ids.length || s.money<sessionFee) return false;
  b.session={day:s.day+Number(s.clock>=sessionHour(b)),ids,served:[]};
  return true;
}
export function appointment(s,b,p) {
  return b.cond && sessionState(s,b)==="Open" && b.session.ids.includes(p.id) &&
    (b.session.served.includes(p.id) || (s.money>=sessionFee &&
    (teaching(b.type)?p.campus===b.id:p.health<100)));
}
// Only simulation arrivals can settle a charge. Viewing, pausing and
// reopening a room cannot award a class credit or repeat a payment.
export function completeSession(s,b,p) {
  if(p.dest!==b.id || p.plan!==sessionType(b) || p.path?.length || p.ride ||
     p.shopCar || !appointment(s,b,p) || b.session.served.includes(p.id)) return false;
  if(teaching(b.type)) {
    if(!attend(s,p,b,true)) return false;
  } else {
    p.health=Math.min(100,p.health+12);
    remember(p,s.day,"Visited the evening clinic");
  }
  b.session.served.push(p.id);
  s.money-=sessionFee;
  receipt(s,"operating",-sessionFee);
  return true;
}

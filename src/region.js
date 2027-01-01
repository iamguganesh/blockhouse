import {graduate,eligible,entrySeats} from "./qualifications.js";
import { createCity, accrue, tick } from "./sim.js";
import { forecast } from "./climate.js";
import { totals } from "./census.js";
import { serviceMap } from "./roads.js";
import { shuttleRun } from "./dispatch.js";
import { remember } from "./stories.js";
import { book, levy, receipt, settleCash } from "./commerce.js";
import { distribute } from "./utilities.js";
import { assess } from "./wellbeing.js";

export const regionalUnlock = 100;
export const foundingCost = 3000;
export const townName = s => s.east ? "Eastbank" : "Willow Vale";

// A save has exactly one active root and one plain sibling. Prepare a
// replacement without touching the current game in case storage is full.
export function switchTown(s) {
  const { neighbour, ...home } = s;
  if (neighbour) return {...neighbour, clock:s.clock, neighbour:home};
  if (!(s.peak>=regionalUnlock && s.money>=foundingCost)) return null;
  home.money -= foundingCost;
  const next = createCity();
  next.graphics=s.graphics;
  next.clock=s.clock;
  next.east=true;
  next.neighbour=home;
  return next;
}

// Contracts are resident-owned. A foreign building ID must never be
// resolved against the resident's own town, even after switching towns.
export function regionalWorkers(s) {
  const list=[];
  for(const o of s.objects) for(const u of o.units||[])
    for(const p of u.family||[]) if(p.regionalJob) list.push(p);
  return list;
}
function hireAcross(home,work,active,h) {
  const firms=work.objects.filter(o=>o.jobs || o.visitingStaff);
  const free=new Map();
  for(const firm of firms) {
    firm.visitingStaff=0;
    firm.visitingTrainees=0;
    if(firm.connected && firm.cond && !firm.abandoned && !firm.manual)
      free.set(firm,Math.max(0,firm.jobs-(firm.staff||0)-(firm.localStaff||0)));
  }
  const candidates=[];
  for(const o of home.objects) for(const u of o.units||[])
    for(const p of u.family||[]) if(p.regionalJob || (h===5 && u.occupied &&
      !p.job && !p.movingIn && !p.campus && p.age>=18 && p.age<65 && p.health>=65 &&
      !p.ride && !p.shopCar)) candidates.push({p,o});
  // Recheck the actual ramps in both directions at the start of each day.
  const reach=city=>{
    const gate=city.objects.find(o=>o.highway && o.cond);
    const cache=new Map();
    let route;
    return o=>{
      if(!gate) return false;
      route??=serviceMap(city.objects);
      if(!cache.has(o)) cache.set(o,!!(route(o,gate)?.length && route(gate,o)?.length));
      return cache.get(o);
    };
  };
  const pickup=reach(home),drop=reach(work);
  const runs=new Map();
  let named=0;
  candidates.sort((a,b)=>Number(!!b.p.regionalJob)-Number(!!a.p.regionalJob));
  for(const {p,o} of candidates) {
    const old=p.regionalJob;
    let firm=old && firms.find(f=>f.id===old.id);
    if(!free.get(firm) || firm.visitingStaff>=free.get(firm) || !eligible(firm,p)) firm=null;
    if(h===5 && named<6 && pickup(o)) {
      if(!firm || !drop(firm)) firm=firms.find(f=>free.get(f)>f.visitingStaff && eligible(f,p) &&
        ["company","factory"].includes(f.type) && drop(f));
    } else if(h===5) firm=null;
    if(!firm || !o.connected || o.abandoned || p.job || p.campus || p.age>=65 || p.health<65) {
      if(old) remember(p,home.day,"Left the job in "+townName(work));
      delete p.regionalJob;
      delete p.away;
      continue;
    }
    if(old?.id!==firm.id) {
      p.regionalJob={id:firm.id,town:townName(work),role:firm.type==="factory"?"Factory":"Office"};
      remember(p,home.day,"Joined a "+p.regionalJob.role.toLowerCase()+" in "+townName(work));
    }
    delete p.application;
    firm.visitingStaff++;
    if(firm.type==="company" && !graduate(p)) firm.visitingTrainees++;
    named++;
    p.away=h>=5 && h<20;
    if(h===12) p.shiftPay=118+(p.degree?45:p.diploma?15:0)-8;
    if(h===5 || h===16) {
      const stop=active===home?o:firm;
      if(!runs.has(stop)) runs.set(stop,[]);
      runs.get(stop).push({id:p.id,name:p.name});
    }
  }
  // Remove stale riders even when a workplace closes mid-trip. IDs
  // are local to a town, so match the leg before checking passenger IDs.
  if(active.trips?.length) {
    const ids=new Set(candidates.filter(({p})=>p.regionalJob).map(({p})=>p.id));
    for(const t of active.trips) if(t.kind==="commuter" && t.homeEast===!!home.east)
      t.riders=t.riders.filter(r=>ids.has(r.id));
    active.trips=active.trips.filter(t=>t.kind!=="commuter" || t.riders.length);
  }
  for(const [stop,riders] of runs)
    shuttleRun(active,stop,(h===5)===(active===home),riders,townName(h===5?work:home),!!home.east);
  let left=home.census.idleLocals, trained=home.census.idleGraduates||0;
  for(const [firm,places] of free) {
    const entry=Math.max(0,entrySeats(firm)-(firm.trainees||0)-(firm.localTrainees||0)-firm.visitingTrainees);
    const n=Math.min(left,places-firm.visitingStaff,trained+entry);
    if(firm.type==="company") firm.visitingTrainees+=Math.max(0,n-trained);
    trained=Math.max(0,trained-n);
    firm.visitingStaff+=n;
    left-=n;
  }
  home.namedCommuters=named;
  home.commuters=home.census.idleLocals-left+named;
  totals(home);
}

// Today's orders are filled locally first. Reserve only the unmet orders
// for a neighbour, then let the normal export ledger settle each batch.
function orders(s) {
  const balance=new Map();
  for (const o of s.objects) {
    if (!o.connected || !o.cond || o.abandoned || !(o.staff || o.localStaff || o.visitingStaff)) continue;
    const n=o.type==="store" ? book(s,o).customers : o.type==="factory" ? -(o.stock||0) : 0;
    balance.set(o.marketId,(balance.get(o.marketId)||0)+n);
  }
  return [...balance.values()].reduce((n,v)=>n+Math.max(0,v),0);
}

function spare(s,key) {
  let free=0;
  for (const o of s.objects) {
    if (o.type===key && o.attached) free+=o.capacity||0;
    if (o.roadConnected) free-=o.serviceDemand?.[key]||0;
  }
  return Math.max(0,Math.floor(free));
}
export function shareServices(s,enabled) {
  const other=s.neighbour;
  if (!other) return;
  for (const [a,b] of [[s,other],[other,s]]) {
    const water=enabled?Math.min(7200,spare(b,"water")):0;
    const solar=enabled?Math.min(200,spare(b,"solar")):0;
    if (a.intertie?.water!==water || a.intertie?.solar!==solar ||
        a.sharing!==enabled) {
      a.intertie={water,solar};
      a.sharing=enabled;
      distribute(a);
    }
  }
}
function payForImports(city,supplier) {
  const used=city.importsUsed;
  const fee=((used?.water?.used||0)/1000+(used?.solar?.used||0)*.04)/24;
  if (!fee) return;
  receipt(city,"operating",-fee);
  settleCash(city,-fee);
  city.economy.month.cost+=fee;
  levy(supplier,"fees",fee);
}
export function regionalHour(s) {
  const other=s.neighbour;
  if (!other) return accrue(s);
  const h=Math.floor(s.clock);
  if (s.economy.stamp>=s.day*24+h) return 0;
  other.clock=s.clock;
  other.weather=forecast(other.day,h%24);
  for (const city of [s,other]) {
    city.commuters=0;
    totals(city);
  }
  if (s.sharing) shareServices(s,true);
  // The map left behind does not run vehicle ticks. Retire its visual
  // trips and expire any old shift before scheduling the next one.
  for(const city of [s,other]) if(city.trips)
    city.trips=city.trips.filter(t=>t.kind!=="commuter" ||
      (city===s && t.shift===city.day && h<(t.morning?12:22)));
  hireAcross(s,other,s,h);
  hireAcross(other,s,s,h);
  if (h===18) {
    s.neighbourOrders=orders(other);
    other.neighbourOrders=orders(s);
  }
  const deposit=accrue(s);
  accrue(other);
  if (s.sharing) {
    payForImports(s,other);
    payForImports(other,s);
  }
  if (h===18) for (const city of [s,other]) {
    const shipped=city.objects.reduce((n,o)=>n+(o.trade?.day===city.day ? o.trade.regional||0 : 0),0);
    city.shipped=shipped;
    delete city.neighbourOrders;
    // Income tax follows the commuter home.
    levy(city,"tax",city.commuters*2);
  }
  if (h===24) {
    other.clock=0;
    tick(other);
  }
  assess(other);
  return deposit;
}

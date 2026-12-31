import { createCity, accrue, tick } from "./sim.js";
import { forecast } from "./climate.js";
import { totals } from "./census.js";
import { book, levy } from "./commerce.js";
import { distribute } from "./utilities.js";
import { receipt, settleCash } from "./commerce.js";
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

// Only the aggregate workforce crosses town boundaries. Named residents
// keep their physical workplace and on-screen journey in their own town.
function hireAcross(home,work) {
  let left = home.census.idleLocals;
  home.commuters=0;
  for (const firm of work.objects) {
    if (!firm.jobs && !firm.visitingStaff) continue;
    const places = firm.connected && firm.cond && !firm.abandoned && !firm.manual ?
      Math.max(0,(firm.jobs||0)-(firm.staff||0)-(firm.localStaff||0)) : 0;
    firm.visitingStaff=Math.min(left,places);
    left-=firm.visitingStaff;
    home.commuters+=firm.visitingStaff;
  }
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
  hireAcross(s,other);
  hireAcross(other,s);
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

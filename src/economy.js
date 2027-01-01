import { renovate } from "./ownership.js";
import { requirement } from "./progression.js";
import { sewage } from "./sewage.js";
import { tradingHour, receipt, settleCash, serviceRates } from "./commerce.js";
import { leased, record, countUnit } from "./census.js";
import { distribute } from "./utilities.js";
import { assess, unhappy } from "./wellbeing.js";
import { price, height } from "./config.js";
import { bankDistance, pierFee } from "./river.js";
export const privateTypes = ["flat", "store", "factory", "company", "farm"];
export const privateLot = (o) => privateTypes.includes(o.type);
export const departments = {
  water: "Water",
  solar: "Power",
  education: "Education",
  transit: "Transit",
  safety: "Emergency services",
};
export const policies = { conservation: 22, cleanAir: 35 };
export const START = 25125;
export const week = 168;
export function department(o) {
  if (o.type === "sewer") return "water";
  if (["security", "clinic", "firehouse", "shelter", "pump"].includes(o.type))
    return "safety";
  if (["busstop", "busstand", "rail", "metro"].includes(o.type))
    return "transit";
  if (["school", "university"].includes(o.type)) return "education";
  return o.type;
}
export function funding(s, key) {
  return Math.max(0.5, Math.min(1.5, (s.economy?.budget[key] ?? 100) / 100));
}
export function startEconomy(s, newGame = false) {
  if (s.economy) return s;
  if (newGame) s.money = START;
  s.economy = {
    budget: Object.fromEntries(Object.keys(departments).map((k) => [k, 100])),
    policies: {},
    fares: true,
    fees: false,
    taxRate: 100,
    carry: 0,
    month: { tax: 0, fees: 0, cost: 0, fares: 0 },
    capital: 0,
  };
  // Settle only the unpaid portion of the old landlord ledger once.
  if (!newGame) {
    s.money += Math.round(s.rentEarned || 0);
    for (const o of s.objects)
      s.money += Math.max(0, (o.sales || 0) - (o.salesPaid || 0));
  }
  s.collected = s.rentEarned = s.salesCollected = 0;
  for (const o of s.objects) {
    if (o.toll) o.toll.capital ??= 1200;
    if (!privateLot(o)) o.capital ??= capitalCost(o);
    if (o.zoned) for (const u of o.units || []) delete u.unlisted;
  }
  return s;
}
export function terrain(o) {
  if (o.type === "bridge") return 2;
  if (!["road", "path"].includes(o.type) || !o.len) return 1;
  if (o.tunnel) return 3;
  const count = Math.ceil(o.len);
  let extra = 0;
  for (let i = 0; i < count; i++) {
    const t = o.len * ((i + 0.5) / count - 0.5);
    const x = o.x + t * Math.cos(o.a),
      z = o.z - t * Math.sin(o.a);
    if (bankDistance(x, z) < 0) extra++;
    else if (height(x, z) > 1.25) extra += 2;
  }
  return 1 + extra / count;
}
export function capitalCost(o) {
  if (privateLot(o) || o.highway || o.fixed || o.feeder) return 0;
  return Math.round(
    price(o) *
      terrain(o) *
      (o.wide ? 2.25 : 1) *
      (o.type === "road" ? 1 : 2 ** ((o.level || 1) - 1)),
  );
}
export function expansion(o) {
  const basis = o.moduleBase ?? o.capital ?? capitalCost(o);
  return Math.ceil(basis * 0.65);
}
export function extend(o) {
  const cost = expansion(o);
  o.moduleBase ??= o.capital ?? capitalCost(o);
  o.capital = (o.capital ?? capitalCost(o)) + cost;
  o.modules = (o.modules || 0) + 1;
  o.level = (o.level || 1) + 1;
  return cost;
}
export function investment(o) {
  if (privateLot(o) || o.fixed || o.feeder) return 0;
  return (
    (o.capital ?? capitalCost(o)) +
    (Number.isFinite(o.signal) ? 750 : 0) +
    (o.toll ? (o.toll.capital ?? 1200) : 0)
  );
}
export const operating = (s, o) =>
  o.cond === 0 ? 0 : investment(o) * 0.02 * funding(s, department(o));
export function tilesOf(o) {
  return Math.max(1, (((o.lotW ?? 3) + 1) * ((o.lotD ?? 3) + 1)) / 4);
}
export function utilization(o) {
  if (o.abandoned || o.cond === 0 || !o.connected) return 0;
  if (o.units) return o.units.filter(leased).length / o.units.length;
  return Math.min(
    1,
    ((o.staff || 0) + (o.localStaff || 0) + (o.visitingStaff||0)) / Math.max(1, o.jobs || 1),
  );
}
export function taxes(o) {
  const used = utilization(o) * tilesOf(o);
  // Weekly assessments per 2 m square, calibrated to the starter district.
  const density =
    (o.roomsPerFloor ? 2.6 : 1) *
    (o.baseUnits ? o.units.length / o.baseUnits : 1);
  const value = (o.landValue || 1) * density * 1.35 ** ((o.level || 1) - 1);
  const activity = {
    flat: 1,
    store: 1.2 + 0.3 * (o.localShare || 0),
    farm: 1,
    factory: 1.35,
    company: 1.6,
  }[o.type];
  return (
    used * value * (5.5 + 2.23 * activity) +
    (o.units && used
      ? o.units.reduce((tax, u) => tax + (u.locals || 0) * 0.8, 0)
      : 0)
  );
}
export function emergencyLoan(s) {
  if (s.money >= 0 || s.economy.loanHours > 0) return false;
  s.money += 5000;
  s.economy.loanHours = week * 10;
  return true;
}
export function weekly(s) {
  const e = s.economy;
  const services = { water: 0, power: 0, parking: 0 };
  let tax = 0,
    fees = 0,
    base = 0,
    roads = 0,
    length = 0,
    occupied = 0,
    utility = 0;
  for (const o of s.objects) {
    if (e.fees) {
      const rates = serviceRates(o);
      for (const k of ["water", "power", "parking"]) services[k] += rates[k];
    }
    if (privateLot(o)) {
      tax += taxes(o);
      const occupiedTiles = tilesOf(o) * utilization(o);
      occupied += occupiedTiles;

      continue;
    }
    const cost = operating(s, o);
    base += cost;
    if (o.type === "road" && cost) {
      roads += cost;
      length += o.len / 2;
    }
    if (["water", "solar"].includes(o.type) && o.capacity)
      utility += cost * Math.max(0, 1 - (4 * (o.used || 0)) / o.capacity);
  }
  const sprawl =
    0.5 * (roads * Math.max(0, 1 - occupied / Math.max(1, length)) + utility);
  const policy = Object.entries(policies).reduce(
    (n, [k, v]) => n + (e.policies[k] ? v : 0),
    0,
  );
  const transit =
    ((s.pier ? pierFee : 0) +
      (s.lines || []).reduce((n, l) => n + (l.capital || 0), 0)) *
    0.02 *
    funding(s, "transit");
  const repayment = e.loanHours > 0 ? 550 : 0;
  const cost = base + transit + sprawl + policy + repayment;
  fees = services.water + services.power + services.parking;
  tax *= e.taxRate / 100;
  return {
    tax,
    services,
    repayment,
    fees,
    base,
    transit,
    sprawl,
    policy,
    cost,
    net: tax + fees - cost,
  };
}
export function economyTick(s) {
  const e = s.economy,
    stamp = s.day * 24 + Math.floor(s.clock);
  if (e.stamp >= stamp) return 0;
  e.stamp = stamp;
  const before = s.riverPollution || 0;
  sewage(s, true);
  if (before !== s.riverPollution) distribute(s);
  const flow = weekly(s);
  if (flow.repayment) e.loanHours--;
  for (const k of ["tax", "fees", "cost"]) e.month[k] += flow[k] / week;
  const start = s.money;
  receipt(s, "tax", flow.tax / week);
  receipt(s, "operating", -flow.cost / week);
  for (const [key, value] of Object.entries(flow.services))
    receipt(s, key, value / week);
  settleCash(s, flow.net / week);
  tradingHour(s, Math.floor(s.clock));
  return s.money - start;
}
export function monthly(s) {
  const m = s.economy.month;
  const income =
    (m.activity || 0) +
    (m.events || 0) +
    m.tax +
    m.fees +
    m.fares +
    (s.tollIncome || 0) +
    (s.showIncome || 0) +
    (s.ferryIncome || 0);
  return {
    month: (s.day - 1) / 30,
    ...m,
    tolls: s.tollIncome || 0,
    shows: s.showIncome || 0,
    ferries: s.ferryIncome || 0,
    net: Math.round(income - m.cost),
  };
}
export function closeLedger(s) {
  const report = monthly(s);
  s.statements = [report, ...(s.statements || [])].slice(0, 12);
  s.economy.month = { tax: 0, fees: 0, cost: 0, fares: 0 };
  s.showIncome = s.ferryIncome = s.tollIncome = 0;
  for (const o of s.objects) {
    if (o.toll) o.toll.month = 0;
    if (o.sales) o.sales = o.salesPaid = 0;
  }
  return report.net;
}
export function develop(s, expandHome) {
  const score = assess(s);
  let changed = false;
  for (const o of s.objects.filter(privateLot)) {
    if (o.deed) {
      if (renovate(o,s.day)) changed=true;
      continue;
    }
    const short =
      !o.connected ||
      o.satisfaction < unhappy ||
      (o.roomsPerFloor && o.missing?.length);
    o.stress = short ? (o.stress || 0) + 1 : 0;
    if (o.stress >= 7 && !o.abandoned) {
      o.abandoned = true;
      changed = true;
      for (const u of o.units || []) {
        if (countUnit(u)) record(s, "departures", countUnit(u));
        delete u.locals;
        u.occupied = false;
        delete u.expected;
      }
    }
    if (!short && o.abandoned) {
      delete o.abandoned;
      changed = true;
    }
    if (short) {
      o.growth = 0;
      continue;
    }
    o.cond = 100;
    for (const u of o.units || []) u.cond = 100;
    o.growth =
      score >= 60 && (o.satisfaction ?? score) >= 60 && utilization(o) >= 0.6
        ? (o.growth || 0) + (o.landValue > 1 && utilization(o) >= 0.85 ? 1.5 : 1)
        : 0;
    if (
      o.growth >= 7 &&
      expandHome &&
      o.roomsPerFloor &&
      o.level >= 3 &&
      o.floors < 10 &&
      s.peak >= requirement({type:"tower"}) &&
      s.jobAccess &&
      score >= 65
    ) {
      expandHome(o, o.units[0].rent);
      o.growth = 0;
      changed = true;
    }
    if (s.homeOffer?.home === o.id && s.homeOffer.until > s.day*24+s.clock) continue;
    if (o.growth >= 7 && (o.level || 1) < 3) {
      o.level = (o.level || 1) + 1;
      o.growth = 0;
      changed = true;
      if (
        expandHome &&
        o.units &&
        s.jobAccess &&
        score >= 65 &&
        o.floors < (o.roomsPerFloor ? 10 : 3)
      ) {
        o.baseUnits ??= o.units.length;
        expandHome(o, o.units[0].rent);
      }
      for (const u of o.units || []) u.quality = Math.max(u.quality, o.level);
      if (o.type === "factory" && o.level === 3) o.filters = true;
    }
  }
  return changed;
}

export const repairPrice = o =>
  Math.ceil((100-o.cond)*(o.industry ? 4800 : price(o))/300);

const streets = new Set(["road","bridge","circle","path"]);
const facilities = new Set(["lamp","sewer","water","solar","pump","school","university",
  "clinic","security","firehouse","recycling","landfill","busstand","busstop",
  "rail","metro","shelter","bin","graveyard","park"]);
export function maintain(s) {
  if (!s.economy) return;
  const settings = s.maintenance ??= {};
  const queue = s.objects.filter(o => !o.fixed && !o.feeder && !o.highway &&
    o.cond <= 65 && ((streets.has(o.type) && settings.roads !== false) ||
      (facilities.has(o.type) && settings.services !== false)));
  queue.sort((a,b)=>a.cond-b.cond || Number(streets.has(b.type))-Number(streets.has(a.type)));
  let count=0, paid=0;
  for (const o of queue) {
    const cost=repairPrice(o);
    if (!(cost>0 && s.money-cost >= 500)) continue;
    s.money-=cost;
    paid+=cost;
    count++;
    o.cond=100;
  }
  if (count) {
    s.economy.capital+=paid;
    settings.last={day:s.day,count,paid};
    s.redevelop=true;
  }
}

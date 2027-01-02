import {admissions,sights} from "./tourism.js";
import {advanceField,harvestToday} from "./farming.js";
import {available,unload,lotForSale,buyerOrder,invoice} from "./granary.js";
import {preparing,calendar} from "./climate.js";
import { distributeCustomers, spendAt, foodShop } from "./shops.js";
// City receipts only. Private turnover and cargo quantities stay on each business.
export const revenueNames = {
  tax: "Property & income tax",
  retail: "Shop sales tax",
  imports: "Import duty",
  exports: "Export fees",
  offices: "Company profit tax",
  produce: "Local grain · kg",
  grainExports: "Grain exports after fees · kg",
  grainPickups: "Barn sales · kg",
  bank: "Bank profit tax",
  water: "Water bills",
  power: "Power bills",
  parking: "Parking",
  waste: "Waste pickup",
  fares: "Transit",
  ferries: "Ferries",
  tolls: "Tolls",
  shows: "Entertainment",
  tourism: "Tourist tickets",
  festival: "Festival permits",
};
export function journal(s) {
  const days = (s.economy.days ??= []);
  if (days[0]?.day !== s.day) {
    days.unshift({ day: s.day, income: 0, cost: 0, net: 0 });
    days.length = Math.min(days.length, 7);
  }
  return days[0];
}
// Fares, permits and tolls already post to the wallet elsewhere.
export function receipt(s, key, value) {
  if (!s.economy || !value) return;
  const d = journal(s);
  d[key] = (d[key] || 0) + value;
  if (value > 0) d.income += value;
  else d.cost -= value;
  d.net += value;
}
export function settleCash(s, value) {
  const e = s.economy;
  e.carry = (e.carry || 0) + value;
  if (Math.abs(e.carry - Math.round(e.carry)) < 1e-9)
    e.carry = Math.round(e.carry);
  const payout = Math.trunc(e.carry);
  s.money += payout;
  e.carry -= payout;
  return payout;
}
export function levy(s, key, value, o, count = 0) {
  if (!s.economy || !(value > 0)) return;
  receipt(s, key, value);
  if (count) {
    const u = (journal(s).units ??= {});
    u[key] = (u[key] || 0) + count;
  }
  const month = s.economy.month;
  month.activity = (month.activity || 0) + value;
  if (o) book(s, o).city += value;
  settleCash(s, value);
}
export function book(s, o) {
  if (o.trade?.day !== s.day)
    o.trade = {
      day: s.day,
      city: 0,
      gross: 0,
      customers: 0,
      imports: 0,
      exports: 0,
      output: 0,
      deliveries: 0,
      contracts: 0,
    };
  return o.trade;
}
const workers = (o) =>
  o.connected && o.cond && !o.abandoned
    ? Math.min(o.jobs ?? Infinity, (o.staff || 0) + (o.localStaff || 0) + (o.visitingStaff || 0))
    : 0;
const sectors = [
  ["Design studio", 48],
  ["Software", 72],
  ["Accounting", 56],
];
export function sector(o) {
  let n = 0;
  for (const c of String(o.id)) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return sectors[n % sectors.length];
}
function sale(s, o, amount) {
  o.sales = (o.sales || 0) + amount;
  book(s, o).gross += amount;
}
// Residents spend from their existing ₹16 daily living allowance.
// Only the city's 5% share enters the treasury, including fractional rupees.
export const roomRate = 80;
export const rooms = o => 6 * (o.level || 1);
export function occupiedRooms(s, o) {
  const stay = o.stay;
  return stay && (stay.day === s.day || (stay.day + 1 === s.day && s.clock < 10))
    ? stay.count : 0;
}
function retailSale(s, o, amount, count, category) {
  const b = book(s, o);
  b[category] = (b[category] || 0) + count;
  sale(s, o, amount);
  const d = journal(s);
  d.spending = (d.spending ?? Math.round((d.retail || 0) * 20)) + amount;
  levy(s, "retail", amount / 20, o, count);
  return true;
}
export function purchase(s, o, n = 1) {
  if (o.type !== "store" || !Number.isSafeInteger(n) || n <= 0) return false;
  const amount = spendAt(o) * n;
  if (!s.economy) {
    o.sales = (o.sales || 0) + amount;
    return true;
  }
  if (!workers(o) || s.clock < 9 || s.clock >= 13) return false;
  return retailSale(s, o, amount, n, "customers");
}

export function visitorPurchase(s, o) {
  if (!s.economy || o.type !== "store" || !workers(o)) return false;
  if (o.special === "Restaurant" && s.clock >= 17 && s.clock < 22) {
    const b = book(s, o);
    if ((b.dinners || 0) >= workers(o) * 8) return false;
    return retailSale(s, o, spendAt(o), 1, "dinners");
  }
  if (o.special !== "Hotel" || s.clock < 15 || s.clock >= 24) return false;
  const count = occupiedRooms(s, o);
  if (count >= rooms(o)) return false;
  o.stay = {day:s.day, count:count+1};
  return retailSale(s, o, roomRate, 1, "bookings");
}
export function serviceRates(o) {
  const active =
    o.connected &&
    o.cond &&
    !o.abandoned &&
    (o.units ? o.population : workers(o));
  const load = active && o.serviceDemand;
  return {
    water: (load?.water || 0) * 0.001 * 7,
    power: (load?.solar || 0) * 0.04 * 7,
    parking: o.type === "parking" && o.cond ? (o.cars?.length || 0) * 3.5 : 0,
  };
}
// Quote every factory on the same road network before allocating orders.
// Excess inventory depresses export bids. Local scarcity raises shop bids.
export function marketQuote(orders, stock) {
  const balance = (orders - stock) / Math.max(1, orders + stock);
  const local = Math.round(500 + 175 * balance) / 100;
  const abroad = Math.round(600 + 90 * Math.min(0, balance)) / 100;
  return { orders, stock, local, abroad };
}

// One pass per business hour. Districts are connected street circuits with highway access.
// Outside buyers pay at the barn only after the vehicle has arrived.
// A cancelled pickup never removes stock or creates a second sale.
export function collectGrain(s,farm,requested){
  const kg=Math.min(requested,lotForSale(farm,s.day));
  if(!kg) return 0;
  farm.grain-=kg;
  unload(s.objects);
  const b=book(s,farm);
  const buyer=buyerOrder(farm,s.day);
  const total=kg*buyer.rate;
  farm.lastPickup={day:s.day,buyer:buyer.name,kg,total};
  b.pickups=(b.pickups||0)+kg;
  sale(s,farm,total);
  levy(s,"grainPickups",total,farm,kg);
  return kg;
}

export function finishExport(s,farm,trip){
  const order=farm?.shipment;
  if(!order || order.id!==trip.id) return;
  const bill=invoice(order,s.day*24+s.clock);
  delete farm.shipment;
  farm.grain-=bill.kg;
  unload(s.objects);
  farm.lastExport=bill;
  book(s,farm).exports+=bill.kg;
  sale(s,farm,bill.gross);
  levy(s,"grainExports",bill.net,farm,bill.kg);
}

function morningMarket(s,m){
  if(!m.depots.length) return;
  const crops=m.depots.reduce((total,d)=>total+available(d),0);
  let demand=Math.min(crops,m.orders*12),remaining=crops;
  for(const farm of m.depots){
    const b=book(s,farm);
    if(b.sold) continue;
    const stock=available(farm);
    b.sold=true;
    // Split shop orders proportionally without fractional sacks.
    const kg=remaining?Math.round(demand*stock/remaining):0;
    remaining-=stock;
    demand-=kg;
    farm.grain=stock-kg+(farm.shipment?.kg||0);
    b.deliveries=kg;
    sale(s,farm,kg*2);
    levy(s,"produce",kg*.04,farm,kg);
  }
  for(const shop of m.shops){
    const b=book(s,shop);
    b.produceShare??=Math.min(1,crops/(m.orders*12));
  }
}
export function tradingHour(s, h) {
  if (h < 8 || h > 18) return;
  const markets = new Map();
  let deposits = 0;
  for (const o of s.objects) {
    if(sights[o.type]){
      levy(s,"tourism",admissions(s,o,h));
      continue;
    }
    if (o.units && h === 17)
      for (const u of o.units)
        if (u.account?.bank) deposits += u.account.savings || 0;
    if (!o.connected || !o.cond || o.abandoned) continue;
    const id = o.marketId;
    if (!markets.has(id))
      markets.set(id, {
        shops: [],
        depots: [],
        mills: [],
        homes: [],
        orders: 0,

      });
    const m = markets.get(id);
    if (o.units) {
      if (h >= 9 && h < 13) m.homes.push(o);
      continue;
    }
    if(o.type==="granary"){
      if(h===10) m.depots.push(o);
      continue;
    }
    const staff = workers(o);
    if (!staff) continue;
    const tier = o.level || 1;
    if (o.type === "store") {
      m.shops.push(o);
      m.orders += staff;
    } else if (o.type === "farm" && h===10 && !(o.trade?.day===s.day && o.trade.stored)) {
      const b=book(s,o);
      b.output=harvestToday(o,s.day);
      advanceField(o);
      o.fieldGrain=(o.fieldGrain||0)+b.output;
      b.stored=true;
    } else if (o.type === "factory") {
      m.mills.push(o);
      const b = book(s, o),
        capacity = staff * tier;
      if (h === 8 || h === 13) {
        const n = Math.max(0, capacity * 5 - (o.raw || 0));
        o.raw = (o.raw || 0) + n;
        b.imports += n;
        if (n) o.incoming = (o.incoming || 0) + n;
        levy(s, "imports", n * 0.06, o, n);
      }
      if (h < 18) {
        const n = Math.min(o.raw || 0, capacity);
        o.raw = (o.raw || 0) - n;
        o.stock = (o.stock || 0) + n;
        b.output += n;
      }
    } else if (o.type === "company") {
      const b = book(s, o);
      if (h < 16) b.hours = (b.hours || 0) + staff;
      if (h !== 17 || !b.hours) continue;
      const [, price] = sector(o),
        days = b.hours / 8;
      b.contracts = Math.ceil(days / 4);
      const gross = price * days * tier * (1 + ((o.landValue || 1) - 1) * 0.25);
      sale(s, o, gross);
      levy(s, "offices", Math.max(0, gross - days * 36) * 0.06, o, b.contracts);
    }
  }
  // Estimated daily lending margin on deposits, taxed at 10%. Savings stay untouched.
  if (h === 17) levy(s, "bank", deposits * 0.001 * 0.1);
  if(h===10) unload(s.objects);
  for (const m of markets.values()) {
    if (m.homes.length && m.orders) {
      // Residents without individual routes shop through the same local market.
      if(h===11 && calendar(s.day).end-s.day<=7){
        const sellers=m.shops.filter(foodShop);
        let i=0;
        for(const home of m.homes){
          if(!sellers.length) break;
          if(!preparing(s,home) || !home.units.some(u=>u.locals>0)) continue;
          const shop=sellers[i%sellers.length];
          if(purchase(s,shop)){
            home.pantryUntil=calendar(s.day).end+6;
            shop.unshownSales=(shop.checkoutStamp===s.day*24+h?(shop.unshownSales||0):0)+1;
            shop.checkoutStamp=s.day*24+h;
            if(++i>=sellers.length*4) break;
          }
        }
      }
      const sales = distributeCustomers(m.homes, m.shops, workers, s.weather, h);
      for (const [shop,n] of sales) {
        if (n > 0 && purchase(s, shop, n)) {
          shop.unshownSales = n+(shop.checkoutStamp===s.day*24+h ? (shop.unshownSales||0) : 0);
          shop.checkoutStamp = s.day * 24 + h;
        }
      }
    }
    if(h===10) morningMarket(s,m);
    if (h !== 18) continue;
    // Retailers order replacement stock for goods sold. Export the surplus.
    let demand = m.shops.reduce((n, o) => n + book(s, o).customers, 0);
    const quote = marketQuote(demand, m.mills.reduce((sum, mill) => sum + (mill.stock || 0), 0));
    for (const mill of m.mills) {
      const b = book(s, mill),
        stock = mill.stock || 0;
      b.deliveries = Math.min(stock, demand);
      demand -= b.deliveries;
      b.exports = stock - b.deliveries;
      if (b.exports) mill.outgoing = (mill.outgoing || 0) + b.exports;
      b.market = quote;
      const regional = Math.min(s.neighbourOrders || 0,b.exports);
      if (regional) {
        b.regional=regional;
        s.neighbourOrders-=regional;
      }
      const exportsValue = b.exports * quote.abroad + regional;
      sale(s, mill, b.deliveries * quote.local + exportsValue);
      levy(s, "exports", exportsValue * 0.025, mill, b.exports);
      mill.stock = 0;
    }
  }
  if(h===10) unload(s.objects);
}

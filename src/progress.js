import {rampDepends} from "./flyover.js";
import {outdoorKind} from "./tourism.js";
import { walkRange } from "./shops.js";
import { inUse } from "./capacity.js";
import { requirement } from "./progression.js";
import { closeLedger } from "./economy.js";
import { quote, recordPurchase, reversePurchase } from "./purchases.js";
import { upkeep } from "./config.js";

// A request is tied to a resident, their current home and a real visit.
export const wishes = {
  tree: ["Could we plant a tree where I can watch birds?", 80],
  bench: ["I’d love somewhere to sit on my walk home.", 100],
  lamp: ["Could we light up the street for evening walks?", 140],
  park: ["Could we have a park for everyone to meet in?", 900],
  store: ["Could I get groceries closer to home?", 1200],
  security: ["Can we get a guard nearby for the night shift?", 800],
};
const favourites = {
  Gardener: "tree",
  Reader: "bench",
  Runner: "park",
  Host: "store",
  Explorer: "lamp",
};
export const nearby = (home, b) => Math.hypot(home.x - b.x, home.z - b.z) <= (b.type === "store" ? walkRange : 12);
export function requester(s) {
  const home = s.objects.find((b) => b.id === s.request?.home);
  const resident = home?.units
    ?.flatMap((u) => u.family || [])
    .find((p) => p.id === s.request.resident);
  return resident ? { home, resident } : null;
}
export function nextRequest(s) {
  if (!s.community) return;
  if (s.request && requester(s)) return;
  delete s.request;
  if (s.day < (s.nextRequestDay || 0)) return;
  const candidates = [];
  for (const home of s.objects.filter((b) => b.units)) {
    const people = home.units.flatMap((u) => u.family || []);
    if (!people.length) continue;
    const local = s.objects.filter((b) => nearby(home, b));
    for (const type of Object.keys(wishes)) {
      if (s.economy && requirement({ type }) > (s.peak || 0)) continue;
      if (local.some((b) => outdoorKind(b.type) === type && b.cond > 0)) continue;
      const available = people.filter(p => !p.fulfilledWishes?.includes(type));
      if (!available.length) continue;
      const pool = available.filter(p => p.id !== s.lastRequester);
      const choices = pool.length ? pool : available;
      const fan = choices.find((p) => favourites[p.interest] === type);
      const resident =
        fan || choices[(s.day + choices.length - 1) % choices.length];
      const score =
        (resident.id === s.lastRequester ? -30 : 0) +
        (fan ? 4 : 0) +
        (type === s.lastWish ? -20 : 2) +
        (s.money >= quote(s, { type }) ? 6 : 0) -
        Math.log(quote(s, { type }));
      candidates.push({ home: home.id, resident: resident.id, type, score });
    }
  }
  if (candidates.length)
    s.request = candidates.sort((a, b) => b.score - a.score)[0];
}
export function requested(s, p, b) {
  const q = s.request;
  if (!q || q.resident !== p.id || q.type !== outdoorKind(b.type) || b.cond <= 0)
    return false;
  const home = s.objects.find((o) => o.id === q.home);
  return !!home && nearby(home, b);
}
export function fulfill(s, p, b) {
  if (!requested(s, p, b)) return;
  const type=s.request.type;
  const reward = wishes[type][1];
  s.money += reward;
  p.mood = Math.min(20, p.mood + 6);
  s.thanks = { name: p.name, type, reward, day: s.day };
  s.favours = (s.favours || 0) + 1;
  (p.fulfilledWishes ??= []).push(type);
  s.lastRequester = p.id;
  s.lastWish = type;
  s.nextRequestDay = s.day + 1;
  delete s.request;
}
// Keep sales visible on each business after payment. The town total also
// retains receipts from businesses demolished before the end of the month.
const pendingSales = (o) => Math.max(0, (o.sales || 0) - (o.salesPaid || 0));
const wholeRent = (s) => Math.floor((s.rentEarned || 0) + 1e-9);
export function balances(s) {
  let upkeepCost = 0,
    sales = s.salesCollected || 0,
    monthlyRent = 0,
    occupied = 0,
    total = 0;
  for (const o of s.objects) {
    upkeepCost += upkeep(o);
    sales += pendingSales(o);
    for (const u of o.units || []) {
      total++;
      if (u.occupied) {
        monthlyRent += u.rent;
        occupied++;
      }
    }
  }
  const available = wholeRent(s);
  const rent = Math.round((s.rentEarned || 0) + (s.collected || 0));
  return {
    upkeep: upkeepCost,
    sales,
    monthlyRent,
    occupied,
    total,
    available,
    rent,
    ferries: s.ferryIncome || 0,
    tolls: s.tollIncome || 0,
    shows: s.showIncome || 0,
    net:
      rent +
      sales +
      (s.ferryIncome || 0) +
      (s.tollIncome || 0) +
      (s.showIncome || 0) -
      upkeepCost,
  };
}
export function collect(s) {
  if (s.economy) return 0;
  const amount = wholeRent(s);
  if (amount <= 0) return 0;
  s.rentEarned = Math.max(0, s.rentEarned - amount);
  s.collected = (s.collected || 0) + amount;
  s.money += amount;
  return amount;
}
export function autoCollect(s) {
  if (s.economy) return 0;
  if (s.autoCollect === false) return 0;
  const rent = collect(s);
  let sales = 0;
  for (const o of s.objects) {
    const due = pendingSales(o);
    if (!due) continue;
    sales += due;
    o.salesPaid = o.sales;
  }
  s.salesCollected = (s.salesCollected || 0) + sales;
  s.money += sales;
  return rent + sales;
}
export function closeMonth(s) {
  if (s.economy) return closeLedger(s);
  const { rent, sales, upkeep, net, shows, tolls, ferries } = balances(s);
  const month = (s.day - 1) / 30;
  s.money +=
    net -
    (s.collected || 0) -
    (s.salesCollected || 0) -
    shows -
    tolls -
    ferries;
  s.statements = [
    {
      month,
      rent,
      sales,
      upkeep,
      net,
      ...(ferries ? { ferries } : {}),
      ...(shows ? { shows } : {}),
      ...(tolls ? { tolls } : {}),
    },
    ...(s.statements || []),
  ].slice(0, 12);
  s.ferryIncome = 0;
  s.tollIncome = 0;
  for (const o of s.objects) if (o.toll) o.toll.month = 0;
  s.showIncome = 0;
  s.rentEarned = 0;
  s.collected = 0;
  s.salesCollected = 0;
  for (const o of s.objects)
    if (o.sales || o.salesPaid) o.sales = o.salesPaid = 0;
  return net;
}
export function rememberBuild(s, o) {
  s.lastBuild = {
    id: o.id,
    cost: o.capital ?? quote(s, o),
    until: s.day * 24 + s.clock + 2,
  };
  recordPurchase(s, o);
}
export function refundable(s) {
  const last = s.lastBuild;
  if (!last || s.day * 24 + s.clock > last.until) return;
  const o = s.objects.find((b) => b.id === last.id);
  if (
    !o ||
    o.fixed ||
    inUse(s, o) ||
    rampDepends(s.objects,o) || o.grain || o.fieldGrain || o.largeSilo ||
    o.performances ||
    o.visits ||
    o.sales ||
    o.cars?.length ||
    o.level > 1 ||
    o.units?.some((u) => u.occupied || u.quality > 1)
  )
    return;
  return o;
}
export function undo(s) {
  const o = refundable(s);
  if (!o) return false;
  s.objects.splice(s.objects.indexOf(o), 1);
  if (s.shuttle?.id === o.id) delete s.shuttle;
  reversePurchase(s, o);
  s.money += s.lastBuild.cost;
  if (s.economy)
    s.economy.capital = Math.max(0, s.economy.capital - s.lastBuild.cost);
  delete s.lastBuild;
  return true;
}

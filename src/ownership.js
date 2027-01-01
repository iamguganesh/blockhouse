import {remember} from "./stories.js";

// Offers store IDs only. Always check the current tenancy and available funds
// again when a player responds, including after a save has been restored.
const hour = s => s.day * 24 + Math.floor(s.clock);
const funds = a => a.cash + a.savings;
function spend(a, cost) {
  const cash = Math.min(a.cash, cost);
  a.cash -= cash;
  a.savings -= cost - cash;
}
function eligible(o, day) {
  if (o?.type !== "flat" || o.deed || o.fixed || o.investor || o.abandoned ||
      o.roomsPerFloor || o.units?.length !== 1 || o.rentNotice || o.cond <= 0 ||
      o.nextSaleDay > day) return;
  const u = o.units[0];
  if (!u.occupied || u.unlisted || u.locals || !u.account) return;
  return u.family?.find(p=>p.age >= 18 && !p.movingIn);
}
export function currentOffer(s) {
  const q = s.homeOffer;
  if (!q || hour(s) >= q.until) return;
  const home = s.objects.find(o=>o.id===q.home);
  const buyer = eligible(home, s.day);
  if (!buyer || buyer.id !== q.buyer || funds(home.units[0].account) < q.price / 5) return;
  return {home,buyer,price:q.price};
}
function finish(s, random) {
  delete s.homeOffer;
  s.nextOfferHour = hour(s) + 48 + Math.floor(random()*73);
}
export function offerHour(s, random=Math.random) {
  if (s === globalThis.blockhouseVisit) return;
  if (s.homeOffer) {
    if (currentOffer(s)) return;
    finish(s,random);
    return true;
  }
  const now=hour(s);
  s.nextOfferHour ??= now + 1 + Math.floor(random()*18);
  if (now<s.nextOfferHour || s.clock<8 || s.clock>=21) return;
  s.nextOfferHour=now+3+Math.floor(random()*9);
  const options=[];
  for (const home of s.objects) {
    const buyer=eligible(home,s.day);
    if (!buyer || home.connected===false || home.satisfaction<40) continue;
    const available=funds(home.units[0].account);
    if (available>=600) options.push({home,buyer,available});
  }
  if (!options.length) return;
  const {home,buyer,available}=options[Math.floor(random()*options.length)];
  const max=Math.min(40,Math.floor(available/20));
  const price=100*(30+Math.floor(random()*(max-29)));
  s.homeOffer={home:home.id,buyer:buyer.id,price,until:now+48};
  return true;
}
export function answerOffer(s, q, accept, random=Math.random) {
  if (s===globalThis.blockhouseVisit || !q || q!==s.homeOffer) return false;
  const offer=currentOffer(s);
  if (!offer) return false;
  const {home,price}=offer, u=home.units[0];
  if (accept) {
    const paid=Math.min(price,funds(u.account));
    spend(u.account,paid);
    // A private lender advances the balance to the city. Repayments never
    // go to the city a second time.
    home.deed={buyer:q.buyer, price, day:s.day, rent:u.rent, debt:price-paid,
      stage:0, lastWork:s.day};
    u.rent=0;
    u.ownerOccupied=true;
    delete u.expected;
    delete home.renewals;
    delete home.growth;
    if (s.lastBuild?.id===home.id) delete s.lastBuild;
    s.money+=price;
    remember(offer.buyer,s.day,"Bought our home for ₹"+price);
  } else home.nextSaleDay=s.day+30;
  finish(s,random);
  return true;
}
export const buybackCost = o => o.deed ? o.deed.price*2 + o.deed.stage*1500 : 0;
function release(home) {
  const u=home.units[0];
  u.rent=home.deed.rent;
  delete u.ownerOccupied;
  delete home.deed;
}
export function buyBack(s, home, deed, cost) {
  if (s===globalThis.blockhouseVisit || !s.objects.includes(home) || !deed ||
      deed!==home.deed || cost!==buybackCost(home) || s.money<cost) return false;
  const u=home.units[0];
  if (!u.occupied || !u.account) return false;
  s.money-=cost;
  if (s.economy) s.economy.capital+=cost;
  u.account.cash+=cost-deed.debt;
  release(home);
  home.nextSaleDay=s.day+30;
  return true;
}
export function inheritHome(home) {
  if (!home.deed) return;
  const u=home.units[0];
  if (!u.occupied || !u.family?.length) return release(home);
  if (!u.family.some(p=>p.id===home.deed.buyer)) {
    home.deed.buyer=(u.family.find(p=>p.age>=18)||u.family[0]).id;
    if (u.account) u.account.owner=u.family[0].id;
  }
}
export const renovationCosts=[900,1800,3000];
export function renovate(home,day) {
  const d=home.deed,u=home.units[0],a=u.account;
  const cost=renovationCosts[d.stage];
  if (!cost || !a || !home.connected || day-d.lastWork<7 ||
      funds(a)<cost+500+d.debt) return false;
  spend(a,cost);
  d.stage++;
  remember(u.family[0],day,"Invested ₹"+cost+" in home improvements");
  d.lastWork=day;
  home.cond=u.cond=100;
  home.level=Math.max(home.level||1,Math.min(3,1+d.stage));
  u.quality=Math.max(u.quality,home.level);
  // Keep the existing lot, driveway and family while changing the facade.
  if (d.stage===1) home.style=home.style===4?2:4;
  if (d.stage===2) home.style=3;
  if (d.stage===3) {
    home.style=6;
    home.rich=true;
  }
  return true;
}

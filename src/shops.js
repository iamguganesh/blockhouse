// These businesses share the existing retail payroll, receipts and supply network.
export const shops = [
  ["Grocer", "Picking up groceries", 0, 8],
  ["Vegetable shop", "Buying vegetables", 1, 6],
  ["Fruit shop", "Buying fresh fruit", 2, 8],
  ["Bakery", "Buying bread", 0, 6],
  ["Repair service", "Collecting a repair", 1, 16],
  ["Hotel", "Buying breakfast at the hotel", 2, 12],
  ["Pharmacy", "Collecting medicine", 1, 14],
  ["Bookshop", "Buying a book", 1, 12],
  ["Florist", "Picking up flowers", 0, 10],
  ["Café", "Buying coffee", 2, 6],
  ["Restaurant", "Eating at a restaurant", 0, 16],
].map(([special, errand, shopStyle, spend]) => ({type:"store", special, errand, shopStyle, spend}));
const prices = new Map(shops.map(s => [s.special,s.spend]));
export const spendAt = o => prices.get(o.special) ?? prices.get("Grocer");
export const walkRange = 48;
export function localSale(home, shop, stamp) {
  return shop.type === "store" && home.marketId != null &&
    shop.marketId === home.marketId && shop.checkoutStamp === stamp &&
    shop.unshownSales > 0 && home.lastErrand !== Math.floor(stamp / 24);
}

// Legacy stores and market halls sell groceries. A specialty is a reason
// to travel, so a nearer unrelated business cannot win on distance alone.
export function specialty(o) {
  return shops.find(s => s.special === o.special)?.special || "Grocer";
}
export const foodShop=o=>o.type==="store" && ["Grocer","Vegetable shop","Fruit shop","Bakery"].includes(specialty(o));
export function shoppingNeed(p, day, stores) {
  if (p.errandDay !== day) {
    const available = new Set(stores.map(specialty));
    const menu = shops.filter(s => available.has(s.special));
    if (!menu.length) return;
    const offset = [...String(p.id)].reduce((n,c) => n*31+c.charCodeAt(0) >>> 0, 0);
    p.errand = menu[(offset + day - 1) % menu.length].special;
    p.errandDay = day;
  }
  return p.errand;
}
export const shopOpen = (s,b) => b.type === "store" && b.cond > 0 &&
  !b.abandoned && (!s.economy || (b.connected && (b.staff || b.localStaff)));

// Split headcount demand by product, then send each share to the nearest
// seller with remaining capacity. Never count a household once per shop.
export function distributeCustomers(homes, stores, staff, weather, hour) {
  const groups = new Map(), sales = new Map();
  for (const shop of stores) {
    const kind = specialty(shop);
    if (!groups.has(kind)) groups.set(kind,[]);
    groups.get(kind).push(shop);
  }
  const types = [...groups.values()];
  let population = 0, assigned = 0;
  for (const home of homes) {
    population += home.units.reduce((n,u)=>n+(u.locals || 0),0);
    const daily = Math.floor(population * (weather === "Rain" ? 0.25 : 0.4));
    const count = Math.floor((daily + hour - 9) / 4);
    for (let i=0; i<types.length; i++) {
      let share = Math.floor((count+i+hour)/types.length) -
        Math.floor((assigned+i+hour)/types.length);
      if (share<=0) continue;
      const distance = o => Math.hypot(home.x-o.x,home.z-o.z);
      for (const shop of types[i].sort((a,b)=>distance(a)-distance(b))) {
        const sold = sales.get(shop)||0;
        const n = Math.min(share,4*staff(shop)-sold);
        if (!n) continue;
        sales.set(shop,sold+n);
        share -= n;
        if (!share) break;
      }
    }
    assigned = count;
  }
  return sales;
}

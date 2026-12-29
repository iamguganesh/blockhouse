// These businesses share the existing retail payroll, receipts and supply network.
export const shops = [
  ["Grocer", "Picking up groceries", 0],
  ["Vegetable shop", "Buying vegetables", 1],
  ["Fruit shop", "Buying fresh fruit", 2],
  ["Bakery", "Buying bread", 0],
  ["Repair service", "Collecting a repair", 1],
  ["Hotel", "Buying breakfast at the hotel", 2],
].map(([special, errand, shopStyle]) => ({type:"store", special, errand, shopStyle}));
export const walkRange = 48;
export function localSale(home, shop, stamp) {
  return shop.type === "store" && home.marketId != null &&
    shop.marketId === home.marketId && shop.checkoutStamp === stamp &&
    shop.unshownSales > 0 && home.lastErrand !== Math.floor(stamp / 24);
}

import test from "node:test";
import assert from "node:assert/strict";
import { marketQuote, tradingHour, journal } from "./src/commerce.js";

test("market prices respond to scarcity and reconcile with city receipts", () => {
  assert.equal(marketQuote(0, 0).local, 5);
  assert.ok(marketQuote(40, 10).local > marketQuote(10, 40).local);
  const factory = { type: "factory", connected: true, cond: 100, staff: 1, stock: 10 };
  const second = { ...factory };
  const shop = { ...factory, type: "store", trade: { day: 1, customers: 5 } };
  const s = { day: 1, objects: [shop, factory, second], money: 0, economy: { month: {} } };
  tradingHour(s, 18);
  const q = marketQuote(5, 20);
  assert.equal(second.trade.market.stock, 20);
  assert.equal(factory.trade.gross, 5 * q.local + 5 * q.abroad);
  const fee = 15 * q.abroad * 0.025;
  assert.ok(Math.abs(journal(s).exports - fee) < 1e-8);
  assert.ok(Math.abs(s.money + s.economy.carry - fee) < 1e-8);
});

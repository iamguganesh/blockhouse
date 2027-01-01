import { workDay, dailyIncome, recordWealth } from "./family.js";
import { inheritHome } from "./ownership.js";
import { dist } from "./roads.js";
export function accounts(s) {
  const banks = s.objects.filter((o) => o.type === "bank" && o.cond > 0);
  for (const o of s.objects)
    for (const u of o.units || []) {
      if(o.deed) inheritHome(o);
      if (!u.occupied || !u.family?.length) {
        delete u.account;
        continue;
      }
      const owner = u.family[0].id;
      if (u.account?.owner !== owner)
        u.account = { owner, cash: 0, savings: 0 };
      const bank = banks
        .slice()
        .sort((a, b) => dist(o, a) - dist(o, b))[0];
      u.account.bank = bank?.id;
    }
}
export function payday(s) {
  accounts(s);
  for (const home of s.objects)
    for (const u of home.units || []) {
      const a = u.account;
      if (!a) continue;
      let wages=0;
      for(const p of u.family) {
        if (p.job || p.shiftPay>0) workDay(p,s.day-1);
        wages+=dailyIncome(p);
        delete p.shiftPay;
      }
      let net = wages - 16 * u.family.length - Math.round(u.rent / 30);
      a.payment=0;
      if (home.deed?.debt) {
        const payment = Math.min(home.deed.debt, Math.max(0, Math.floor(net * .3)));
        home.deed.debt -= payment;
        a.payment=payment;
        net -= payment;
      }
      const opening = a.savings;
      a.cash += net;
      if (a.bank) {
        if (a.cash > 0) {
          const deposit = Math.floor(Math.max(0, net) * 0.65);
          a.cash -= deposit;
          a.savings += deposit;
        } else if (a.cash < 0) {
          const withdrawal = Math.min(-a.cash, a.savings);
          a.cash += withdrawal;
          a.savings -= withdrawal;
        }
        if (s.day>1 && (s.day-1)%30===0 && a.interestDay!==s.day) {
          // The first ₹3,000 earns the normal rate. Only surplus savings
          // earn the extra percentage point, which compounds next month.
          const balance=Math.min(opening,a.savings);
          a.interest=Math.floor((balance+2*Math.max(0,balance-3000))/200);
          a.interestDay=s.day;
          a.savings+=a.interest;
        }
      }
      a.cash = Math.max(0, a.cash);
      a.income = wages;
      a.costs = wages - net;
      a.change = a.savings - opening;
      recordWealth(s,home,u);
    }
}
export function ledger(s, bank) {
  return s.objects.flatMap((home) =>
    (home.units || []).flatMap((u, i) =>
      u.account && (!bank || u.account.bank === bank.id)
        ? [{ home, i, name: u.family[0].name, ...u.account }]
        : [],
    ),
  );
}

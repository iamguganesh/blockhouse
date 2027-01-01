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
      const wages = u.family.reduce(
        (sum, p) =>
          sum +
          (p.age < 18
            ? 0
            : p.shiftPay ?? (p.job
              ? 118 + (p.degree ? 45 : p.diploma ? 15 : 0)
              : 76)),
        0,
      );
      for(const p of u.family) delete p.shiftPay;
      let net = wages - 16 * u.family.length - Math.round(u.rent / 30);
      if (home.deed?.debt) {
        const payment = Math.min(home.deed.debt, Math.max(0, Math.floor(net * .3)));
        home.deed.debt -= payment;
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
        if ((s.day - 1) % 30 === 0) a.savings += Math.floor(opening * 0.005);
      }
      a.cash = Math.max(0, a.cash);
      a.income = wages;
      a.costs = wages - net;
      a.change = a.savings - opening;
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

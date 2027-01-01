import { remember } from "./stories.js";
import { renovationCosts } from "./ownership.js";

const milestones = [10, 30, 60];
const raises = [0, 12, 28, 50];
export function experience(p) {
  const days = p.workDays || 0;
  const rank = milestones.filter(n => days >= n).length;
  return {days, raise:raises[rank], next:milestones[rank]};
}

// Count paid workdays independently of the graphics setting and camera.
export function workDay(p,day) {
  if (p.age < 18 || p.lastWorkDay === day) return;
  p.lastWorkDay = day;
  p.workDays = (p.workDays || 0) + 1;
  if (milestones.includes(p.workDays))
    remember(p,day,"Earned an experience raise · ₹"+experience(p).raise+" extra per workday");
}

export function dailyIncome(p) {
  if (p.age < 18) return 0;
  if (!p.job && p.shiftPay == null) return 76;
  const base = p.shiftPay ?? (118 + (p.degree ? 45 : p.diploma ? 15 : 0));
  return base + experience(p).raise;
}

// Only a death within a continuing household transfers the account.
// A new tenant must never inherit a former tenant's balance.
export function passAccount(u,day) {
  const a=u.account, heir=u.family?.[0];
  if (!a || !heir || a.owner===heir.id) return;
  a.owner=heir.id;
  remember(heir,day,"Inherited the household account · ₹"+(a.cash+a.savings));
}

export function familyWealth(home,u) {
  const {cash,savings}=u.account;
  const d=home.deed;
  const equity=d ? d.price + renovationCosts.slice(0,d.stage).reduce((n,c)=>n+c,0) - d.debt : 0;
  const total=cash+savings+equity;
  const share=total/Math.max(1,u.family.length);
  const status=share>=12000?"Wealthy":share>=5000?"Prosperous":share>=1500?"Comfortable":"Starting out";
  return {equity,total,status};
}

export function recordWealth(s,home,u) {
  const a=u.account, {total,status}=familyWealth(home,u);
  if (a.status && a.status!==status)
    remember(u.family[0],s.day,"Family finances · "+status+" · ₹"+total+" net worth");
  a.status=status;
  const month=Math.ceil(s.day/30);
  const history=a.history??=[];
  if (history.at(-1)?.month!==month) {
    history.push({month,total,day:s.day});
    if (history.length>12) history.shift();
  }
}

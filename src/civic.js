import {graduate,eligible} from "./qualifications.js";
import { aftershock, isQuake } from "./bunkers.js";
import { bankDistance } from "./river.js";
import { units, dispatch } from "./dispatch.js";
import { ITEMS } from "./config.js";

export const protections = [
  {
    type: "security",
    risk: "Theft",
    threshold: 10,
    damage: 0,
    loss: 700,
    range: Infinity,
  },
  {
    type: "firehouse",
    risk: "Fire",
    threshold: 35,
    damage: 30,
    loss: 1400,
    range: Infinity,
  },
  {
    type: "pump",
    risk: "Flood",
    threshold: 90,
    damage: 20,
    loss: 2200,
    range: 17,
  },
  {
    type: "shelter",
    risk: "Earthquake",
    threshold: 300,
    damage: 45,
    loss: 3600,
    range: 26,
  },
];
const investors = [
  { type: "factory", unlock: 500, name: "Mira Steel", payment: 32000 },
  { type: "company", unlock: 1500, name: "Northstar Labs", payment: 68000 },
];
export const milestones = [
  ...investors.map((i) => ({
    unlock: i.unlock,
    special: ITEMS[i.type].name + " offer",
  })),
];
export function offers(s) {
  return investors.filter(
    (i) => s.peak >= (s.contracts?.[i.type] || 0) * 500 + i.unlock,
  );
}
export function accept(s, type, x, z, a) {
  const deal = offers(s).find((i) => i.type === type);
  if (!deal) return false;
  const counts = (s.contracts ??= {});
  counts[type] = (counts[type] || 0) + 1;
  s.money += deal.payment;
  (s.zones ??= []).push({
    kind: type,
    plots: [[x, z]],
    a,
    investor: deal.name,
  });
  return true;
}
export const slots = (o) => baseJobs(o) * (o.jobScale || 1);
const baseJobs = (o) =>
  o.abandoned || o.connected === false
    ? 0
    : o.type === "store"
      ? 2 * (o.level || 1)
      : o.type === "farm"
        ? Math.max(1, Math.ceil(((o.lotW || 6) * (o.lotD || 5)) / 6))
        : o.type === "factory"
          ? o.industry
            ? Math.min(32, Math.max(1, Math.round((o.lotW * o.lotD) / 3)))
            : 16
          : o.type === "company"
            ? 24
            : 0;
export function hire(o, p, residents) {
  if (
    !p ||
    p.age < 18 ||
    p.job || p.regionalJob ||
    !slots(o) ||
    !eligible(o,p,residents.filter(q=>q.job===o.id && !graduate(q)).length+
      (o.localTrainees||0)+(o.visitingTrainees||0)) ||
    o.cond === 0 ||
    residents.filter((q) => q.job === o.id).length >= slots(o)
  )
    return false;
  p.job = o.id;
  delete p.application;
  delete p.chosen;
  return true;
}
export function respond(s) {
  if (isQuake(s.incident) || units[s.incident?.service]) return;
  if (s.incident && !s.incident.safe) {
    const event = s.incident;
    const target = s.objects.find((o) => o.id === event.target);
    const rule = protections.find((r) => r.type === event.service);
    if (
      target &&
      rule &&
      s.objects.some(
        (o) =>
          o.type === rule.type &&
          o.cond > 0 &&
          distance(o, target) <= rule.range,
      )
    ) {
      event.safe = true;
      event.response = ITEMS[rule.type].name;
    }
  }
}
export function staffing(s, residents, recruit = false) {
  const places = new Map(s.objects.filter(slots).map((o) => [o.id, o]));
  for (const o of places.values()) {
    o.staff = 0;
    o.trainees = 0;
  }
  function count(o,p){
    o.staff++;
    if(o.type==="company" && !graduate(p)) o.trainees++;
  }
  const available = [];
  for (const p of residents) {
    const o = places.get(p.job);
    if (o && o.staff < slots(o) && eligible(o,p,o.trainees)) {
      count(o,p);
      continue;
    }
    delete p.job;
    if (!p.regionalJob && !p.movingIn && !(p.age < 18)) available.push(p);
  }
  const rank = (o, p) => distance(o, p) - (p.degree ? 40 : p.diploma ? 12 : 0)
    - (p.application?.office===o.id && s.day-p.application.day<=2 ? 15 : 0);
  if (recruit)
    for (const o of places.values()) {
      if (o.manual || !o.cond || o.staff >= slots(o) || !available.length)
        continue;
      let best = -1;
      for (let i = 0; i < available.length; i++)
        if (eligible(o,available[i]) &&
            (best<0 || rank(o, available[i]) < rank(o, available[best]))) best = i;
      if(best<0) continue;
      const worker=available.splice(best,1)[0];
      worker.job=o.id;
      delete worker.application;
      count(o,worker);
    }
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function startIncident(s, rule, target) {
  const protectedBy = s.objects.find(
    (o) =>
      o.type === rule.type && o.cond > 0 && distance(o, target) <= rule.range,
  );
  const safe = protectedBy || (target.rich && rule.type === "security");
  const incident = {
    risk: rule.risk,
    day: s.day,
    target: target.id,
    service: rule.type,
    loss: rule.loss,
    damage: rule.damage,
    safe: !units[rule.type] && !!safe,
    witness: target.units?.flatMap((u) => u.family || [])[0]?.name,
    guarded: !!target.rich,
  };
  if (s.economy && rule.type === "shelter") {
    incident.epicenter = { x: target.x, z: target.z };
    incident.radius = 24;
    incident.safe = false;
  }
  s.incident = incident;
  if (incident.safe)
    incident.response = protectedBy ? ITEMS[rule.type].name : "Estate security";
  return incident;
}
export function rescue(s) {
  const e = s.incident;
  if (units[e?.service]) return dispatch(s);
  if (!e || e.safe || e.crew || s.money < e.loss / 4) return false;
  s.money -= e.loss / 4;
  if (isQuake(e)) e.crew = true;
  else e.safe = true;
  e.response = "Emergency crew";
  return true;
}
export function civicDay(s, random = Math.random) {
  for (const o of s.objects)
    if (!s.economy && o.cond && o.staff)
      o.sales = (o.sales || 0) + o.staff * (o.type === "store" ? 5 : 12);
  const e = s.incident;
  if (e) {
    if (isQuake(e)) aftershock(s, random);
    const o = s.objects.find((b) => b.id === e.target);
    if (isQuake(e) && e.crew) e.loss = Math.round(e.loss * 0.5);
    if (o && !e.safe) {
      if (e.service === "security") {
        if (e.warned || e.guarded) e.loss = Math.round(e.loss / 2);
        const victim = o.units?.find((u) => u.account?.cash > 0)?.account;
        if (victim) {
          e.stolen = Math.min(victim.cash, Math.floor(e.loss / 3));
          victim.cash -= e.stolen;
        }
      }
      s.money -= e.loss;
      for (const u of o.units || [o]) {
        u.cond = Math.max(0, u.cond - e.damage);
        for (const p of u.family || []) {
          p.mood = Math.max(-40, p.mood - 8);
          if (e.service === "clinic") p.health = Math.max(25, p.health - 12);
        }
      }
    }
    if (e.result) s.lastQuake = { ...e.result, day: e.day };
    s.lastIncident = { ...e, cancelled: !o };
    delete s.incident;
    s.safeUntil = s.day + 3;
    if (e.result) return "Earthquake · " + e.result.sheltered + " sheltered · " +
      e.result.survivors + " survived · " + e.result.deaths + " deaths";
    return !o
      ? ""
      : e.risk +
          (e.safe ? " · Protected by " + e.response : " · Lost ₹" + e.loss);
  }
  if (
    s.day < s.safeUntil ||
    !s.community ||
    !(s.peak >= (s.economy ? 500 : 10)) ||
    random() > 0.19
  )
    return "";
  const pool = protections.filter(
    (r) =>
      s.peak >=
        (s.economy
          ? { security: 1500, firehouse: 1500, pump: 7500, shelter: 50000 }[
              r.type
            ]
          : r.threshold) &&
      (r.risk !== "Flood" || s.weather === "Rain"),
  );
  const patients = s.objects.filter((o) =>
    o.units?.some((u) => u.family?.some((p) => p.health < 65)),
  );
  if (s.peak >= (s.economy ? 500 : 20) && (patients.length || random() > 0.8)) {
    const homes = patients.length
      ? patients
      : s.objects.filter((o) => o.population);
    if (homes.length) {
      startIncident(
        s,
        { type: "clinic", risk: "Medical emergency", loss: 900, damage: 0 },
        homes[Math.floor(random() * homes.length)],
      );
      s.incident.opens = Math.floor(random() * 11) + 3;
      return "";
    }
  }
  if (!pool.length) return "";
  const rule = pool[Math.floor(random() * pool.length)];
  const targets = s.objects.filter(
    (o) =>
      o.cond > 0 && (o.units?.some((u) => u.occupied || u.locals) || slots(o)),
  );
  if (!targets.length) return "";
  const waterside =
    rule.risk === "Flood"
      ? targets.filter((b) => bankDistance(b.x, b.z) < 12)
      : [];
  const choices = waterside.length ? waterside : targets;
  const event = startIncident(
    s,
    rule,
    choices[Math.floor(random() * choices.length)],
  );
  event.opens = Math.floor(random() * 12) + 3;
  return "";
}

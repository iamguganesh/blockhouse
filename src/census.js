import {entrySeats} from "./qualifications.js";
import { logDeath, hazard } from "./deaths.js";
// Named households retain their own stories. Other leases store a headcount
// per unit (per wing in larger apartment blocks), never a population multiplier.
export const namedLimit = 96;
export const estimatedAdults = locals => Math.round(locals * 0.62);
export const leased = (u) => !!(u.occupied || u.locals);
export const countUnit = (u) =>
  u.occupied ? u.family?.length || 1 : u.locals || 0;
export const roomLimit = (o) =>
  o.roomsPerFloor
    ? o.floors >= 10
      ? 30
      : o.level >= 3
        ? 20
        : o.level === 2
          ? 10
          : 5
    : o.floors > 1
      ? 4
      : 5;
export const beds = (o) =>
  o.units.reduce((sum, u) => sum + Math.max(roomLimit(o), countUnit(u)), 0);
export function totals(s) {
  let population = 0,
    capacity = 0,
    named = 0,
    workers = 0,
    jobs = 0,
    locals = 0;
  for (const o of s.objects) {
    if (o.units) {
      if (!o.abandoned) capacity += beds(o);
      for (const u of o.units) {
        population += countUnit(u);
        if (u.occupied) {
          named += countUnit(u);
          for (const p of u.family || []) if (p.age >= 18 && !p.job) workers++;
        } else locals += u.locals || 0;
      }
    }
  }
  const available = estimatedAdults(locals);
  let left = available, trained = Math.min(s.localGraduates||0,available);
  // Share workers across open workplaces instead of filling the oldest
  // building to capacity before a newly zoned farm gets its first worker.
  const firms=[];
  let vacancies=0;
  for (const o of s.objects) {
    if (!o.jobs && !o.localStaff) continue;
    o.localStaff=o.localTrainees=0;
    jobs+=o.staff||0;
    if (!o.cond || !o.connected || o.abandoned || o.manual) continue;
    let free=Math.max(0,(o.jobs||0)-(o.staff||0));
    if(o.type==="company"){
      o.localStaff=Math.min(trained,free);
      trained-=o.localStaff;
      left-=o.localStaff;
      jobs+=o.localStaff;
      free=Math.min(free-o.localStaff,Math.max(0,entrySeats(o)-(o.trainees||0)));
    }
    if(free){
      vacancies+=free;
      firms.push({o,free});
    }
  }
  let remaining=firms.length;
  for(const {o,free} of firms){
    const reserve=Math.min(left,remaining);
    const share=vacancies>remaining ? Math.round((left-reserve)*(free-1)/(vacancies-remaining)) : 0;
    const n=Math.min(left,free,(reserve?1:0)+share);
    o.localStaff+=n;
    if(o.type==="company") o.localTrainees=n;
    left-=n;
    jobs+=n;
    vacancies-=free;
    remaining--;
  }
  trained=Math.min(trained,left);
  const namedAway=Math.min(workers,s.namedCommuters||0);
  const away = namedAway + Math.min(left,Math.max(0,(s.commuters||0)-namedAway));
  jobs += away;
  const seeking = workers + left - away;
  return (s.census = {
    population,
    capacity,
    named,
    locals,
    idleLocals: left,
    idleGraduates: trained,
    employed: jobs,
    seeking,
    unemployment: Math.round((100 * seeking) / Math.max(1, seeking + jobs)),
  });
}
export function record(s, key, n = 1) {
  const log = (s.demographics ??= []);
  if (log.at(-1)?.day !== s.day) log.push({ day: s.day });
  while (log[0]?.day <= s.day - 7) log.shift();
  const entry = log.at(-1);
  entry[key] = (entry[key] || 0) + n;
}
export function changes(s) {
  const c = { arrivals: 0, departures: 0, births: 0, deaths: 0 };
  for (const row of s.demographics || [])
    if (row.day > s.day - 7) for (const key in c) c[key] += row[key] || 0;
  c.net = c.arrivals + c.births - c.departures - c.deaths;
  return c;
}
export function migrate(s, random = Math.random) {
  const c = totals(s);
  // Large apartment households use pooled school attendance, once per day.
  if (s.trainingDay!==s.day && s.day%7<6) {
    s.trainingDay=s.day;
    // Advance the longest-enrolled students first. New seats cannot
    // produce graduates until the cohort has attended eight school days.
    const classes=s.schoolClasses??=Array(8).fill(0);
    let seats=s.localStudents||0;
    for(let i=7;i>=0;i--){
      const attending=Math.min(classes[i],seats);
      seats-=attending;
      classes[i]-=attending;
      if(i===7) s.localGraduates=(s.localGraduates||0)+attending;
      else classes[i+1]+=attending;
    }
    classes[1]+=seats;
    s.localGraduates=Math.min(estimatedAdults(c.locals),s.localGraduates||0);
  }
  const shortage=s.peak>=150 ? Math.min(1,(s.schoolShort||0)/Math.max(1,c.population*.16)) : 0;
  let inflow = Math.ceil(Math.max(16,c.population*.12)*(1-.7*shortage));
  const pressure = c.population / Math.max(1, c.capacity);
  const jobs = c.population < 40 ? 1 : Math.max(0.27, 1 - c.unemployment / 125);
  s.housingPremium = Math.max(0, Math.round((pressure - 0.85) * 100));
  for (const o of s.objects) {
    if (!o.units || o.abandoned) continue;
    const cap = roomLimit(o);
    const happy = o.satisfaction ?? s.satisfaction ?? 65;
    const viable = !o.noiseConflict && o.connected && happy >= 40 && o.cond > 0;
    const space = o.units.reduce(
      (n, u) =>
        n +
        (!u.occupied &&
        !u.expected &&
        !u.unlisted &&
        s.day >= (u.listAfter || 0)
          ? Math.max(0, cap - (u.locals || 0))
          : 0),
      0,
    );
    let quota = Math.ceil(space * 0.2);
    for (const u of o.units) {
      if (u.occupied || u.expected || u.unlisted || s.day < (u.listAfter || 0))
        continue;
      const fair =
        (450 + 200 * u.quality + happy * 5) * (1 + s.housingPremium / 100);
      const affordability = Math.exp(Math.min(0.4, 4 * (1 - u.rent / fair)));
      if (u.locals) {
        const cause = hazard(s, o, null, random);
        if (cause || random() < 0.00035 * u.locals) {
          u.locals--;
          record(s, "deaths");
          logDeath(s, o, u, null, cause || "Natural causes");
        }
        if (u.locals && (!viable || u.rent > fair * 1.4) && random() < 0.2) {
          const n = Math.min(u.locals, 1 + Math.floor(random() * 4));
          u.locals -= n;
          record(s, "departures", n);
          continue;
        }
        if (
          viable &&
          u.locals >= 2 &&
          u.locals < cap &&
          random() < 0.0006 * u.locals
        ) {
          u.locals++;
          record(s, "births");
        }
      }
      if (
        !viable ||
        !quota ||
        inflow <= 0 ||
        c.population < 32 ||
        random() >= Math.min(0.96, (happy / 100) * affordability * jobs)
      )
        continue;
      const n = Math.min(
        inflow,
        cap - (u.locals || 0),
        2 + Math.floor(random() * 4),
      );
      if (n > 0) {
        inflow -= n;
        u.locals = (u.locals || 0) + n;
        record(s, "arrivals", n);
        quota = Math.max(0, quota - n);
      }
    }
  }
}

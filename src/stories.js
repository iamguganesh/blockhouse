import { record } from "./census.js";
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function remember(p, day, text) {
  const log = (p.story ??= []);
  if (log[0]?.text === text) return;
  log.unshift({ day, text });
  if (log.length > 12) log.pop();
}
export function seats(o) {
  return o.cond === 0
    ? 0
    : Math.floor(
        (o.type === "school" ? 24 : o.type === "university" ? 36 : 0) *
          (o.level || 1) *
          (o.funding ?? 1),
      );
}
export function enroll(s) {
  const campuses = s.objects.filter(
    (o) => o.type === "school" || o.type === "university",
  );
  s.schoolShort = 0;
  s.localStudents = 0;
  for (const o of campuses) o.students = 0;
  for (const home of s.objects)
    for (const u of home.units || [])
      for (const p of u.family || []) {
        const type =
          p.age >= 6 && p.age < 18 && !p.diploma
            ? "school"
            : p.age >= 18 &&
                p.age < 32 &&
                !p.degree &&
                (p.diploma || p.age >= 20)
              ? "university"
              : null;
        const site =
          type &&
          campuses
            .filter(
              (o) =>
                o.type === type &&
                seats(o) > o.students,
            )
            .sort((a, b) => distance(a, home) - distance(b, home))[0];
        if (site) {
          site.students++;
          if (p.campus !== site.id)
            remember(
              p,
              s.day,
              type === "school" ? "Started school" : "Enrolled at university",
            );
          p.campus = site.id;
        } else {
          delete p.campus;
          if(type==="school") s.schoolShort++;
        }
      }
  let localChildren = 0;
  for (const home of s.objects)
    if (home.units) {
      const before=Math.round(localChildren);
      localChildren+=home.units.reduce((n,u)=>n+(u.locals||0),0)*.16;
      let waiting=Math.round(localChildren)-before;
      if (!waiting) continue;
      for (const school of campuses)
        if (school.type === "school") {
          const n = Math.min(waiting, seats(school) - school.students);
          school.students += n;
          s.localStudents += n;
          waiting -= n;
          if (!waiting) break;
        }
      s.schoolShort += waiting;
      if (waiting) home.school = false;
    }
}
export function attend(s, p, b, extra=false) {
  const mark=extra?"tutoringDay":"classDay";
  if (p.campus !== b.id || p[mark] === s.day || !seats(b)) return false;
  p[mark] = s.day;
  if (!extra) {
    if (b.roll?.day!==s.day) b.roll={day:s.day,count:0};
    b.roll.count++;
  }
  const uni = b.type === "university",
    key = uni ? "lectures" : "classes";
  p[key] = (p[key] || 0) + 1;
  if (p[key] >= (uni ? 12 : 8)) {
    p[uni ? "degree" : "diploma"] = true;
    delete p.campus;
    b.students = Math.max(0, (b.students || 0) - 1);
    b.graduates = (b.graduates || 0) + 1;
    remember(
      p,
      s.day,
      uni ? "Earned a university degree" : "Graduated from school",
    );
    p.mood = Math.min(20, p.mood + 4);
  }
  return true;
}
export function lifeDay(s, random = Math.random) {
  const residents = new Map();
  for (const o of s.objects)
    for (const u of o.units || [])
      if (u.occupied)
        for (const p of u.family || []) residents.set(p.id, { p, u });
  for (const { p, u } of residents.values()) {
    p.socialSince ??= s.day;
    if (s.day-p.socialSince>=2 && p.age>=6) {
      if(!p.lonely) remember(p,s.day,"Missing company and hoping to meet someone");
      p.lonely=true;
      p.mood=Math.max(-50,(p.mood||0)-3);
    }
    if (!p.story) remember(p, s.day, "Settled into the neighbourhood");
    if (p.spouse && !residents.has(p.spouse)) {
      remember(p, s.day, "Said goodbye to " + p.spouseName);
      delete p.spouse;
      delete p.spouseName;
    }
    if (p.job !== p.lastJob) {
      remember(p, s.day, p.job ? "Started a new job" : "Left a job");
      p.lastJob = p.job;
    }
    if ((s.day - 1) % 30 === 0) remember(p, s.day, "Turned " + p.age);
    for (const [id, score] of Object.entries(p.relations || {})) {
      const other = residents.get(+id);
      if (!other || other.u === u || score < 5) continue;
      const q = other.p;
      if (!(p.friends ??= []).includes(q.id)) {
        p.friends.push(q.id);
        remember(p, s.day, "Became friends with " + q.name);
        continue;
      }
      if (
        p.id >= q.id ||
        p.spouse ||
        q.spouse ||
        p.age < 21 ||
        q.age < 21 ||
        Math.abs(p.age - q.age) > 15 ||
        score < 12 ||
        (q.relations?.[p.id] || 0) < 10 ||
        random() > 0.08
      )
        continue;
      if (
        p.parents?.includes(q.id) ||
        q.parents?.includes(p.id) ||
        p.parents?.some((id) => q.parents?.includes(id))
      )
        continue;
      for (const [a, b] of [
        [p, q],
        [q, p],
      ]) {
        a.spouse = b.id;
        a.spouseName = b.name;
        a.wedding = s.day;
        remember(a, s.day, "Married " + b.name);
      }
    }
    const spouse = residents.get(p.spouse)?.p;
    if (
      !spouse ||
      p.id > spouse.id ||
      s.day - p.wedding < 12 ||
      p.age > 48 ||
      spouse.age > 48 ||
      u.family.length >= 4 ||
      s.day - (p.lastBirth || -90) < 45 ||
      random() > 0.018
    )
      continue;
    const id = ++s.serial * 2;
    const name =
      ["Isha", "Jay", "Ari", "Mira", "Rohan", "Diya"][s.serial % 6] +
      " " +
      p.name.split(" ").at(-1);
    const child = {
      id,
      name,
      age: 0,
      trait: ["Active", "Quiet", "Social"][s.serial % 3],
      parents: [p.id, spouse.id],
      x: p.x,
      z: p.z,
      relations: {},
      mood: 0,
      health: 100,
      activity: "Home",
    };
    remember(child, s.day, "Born to " + p.name + " and " + spouse.name);
    u.family.push(child);
    if (s.economy) record(s, "births");
    for (const a of [p, spouse]) {
      remember(a, s.day, "Welcomed " + name);
      a.lastBirth = s.day;
    }
  }
}
export const study = (p) =>
  p.degree
    ? "University graduate"
    : p.campus && p.age >= 18
      ? "University · " + (p.lectures || 0) + "/12"
      : p.diploma
        ? "School graduate"
        : p.age < 6
          ? "Early childhood"
          : p.age < 18
            ? "School · " + (p.classes || 0) + "/8"
            : "Adult";

// A positive encounter can turn into a plan for tomorrow. Store IDs only:
// a removed park or a missed meeting must never force an invalid route.
export function planMeetup(a, b, place, day) {
  if (a.meetup?.day >= day || b.meetup?.day >= day ||
      !(a.relations[b.id] >= 10 && b.relations[a.id] >= 10)) return;
  for (const [p, friend] of [[a, b], [b, a]]) {
    p.meetup = { day: day + 1, friend: friend.id, place: place.id };
    remember(p, day, "Made plans with " + friend.name + " for tomorrow at 16:00");
  }
}

export function meetFriends(a, b, place, day, hour) {
  if (hour < 16 || hour >= 18) return;
  for (const [p, friend] of [[a, b], [b, a]]) {
    const plan = p.meetup;
    if (plan?.day !== day || plan.friend !== friend.id || plan.place !== place.id || plan.met) continue;
    plan.met = true;
    p.mood = Math.min(20, (p.mood || 0) + 3);
    p.socialSince=day; p.lonely=false;
    remember(p, day, "Caught up with " + friend.name + " after lunch");
  }
}

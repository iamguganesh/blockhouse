// Each grant is earned once per town. Keep earned goals even if residents leave.
export const goals = [
  [
    "link",
    "First street",
    "road",
    0,
    1,
    600,
    "Connect a local street to the highway. Tap inland to extend it, then finish the road.",
    "Roads",
  ],
  [
    "lease",
    "Welcome home",
    "flat",
    0,
    1,
    1500,
    "Place water and solar beside a linked street, then zone homes. Owners list them automatically.",
    "Housing",
  ],
  [
    "park",
    "Meet in the park",
    "park",
    500,
    5,
    1200,
    "Get five visits to parks. Place one within walking distance of occupied homes.",
    "Parks",
  ],
  [
    "jobs",
    "Local livelihoods",
    "store",
    5,
    4,
    2000,
    "Employ four residents. Place shops from Stores or accept business offers at the City desk.",
    "Jobs",
  ],
  [
    "supply",
    "Reliable services",
    "water",
    8,
    3,
    2400,
    "Serve every occupied home with water and power at three consecutive day changes. Keep at least eight residents.",
    "Utilities",
  ],
  [
    "wishes",
    "Good neighbours",
    "bench",
    10,
    3,
    1400,
    "Complete three requests. Residents need to visit what you build.",
    "Requests",
  ],
  [
    "rides",
    "Leave the car",
    "road",
    4000,
    10,
    3200,
    "Carry ten passengers to their stops. Connect homes to workplaces and schools.",
    "Transport",
  ],
  [
    "profit",
    "In the green",
    "bank",
    20,
    2,
    3000,
    "Finish two consecutive months with a positive operating balance.",
    "Finances",
  ],
  [
    "school",
    "Graduation day",
    "school",
    1500,
    3,
    4200,
    "Celebrate three graduations. Build schools near families and keep them in good condition.",
    "Education",
  ],
  [
    "clean",
    "Clean air",
    "tree",
    50,
    5,
    5500,
    "Keep all occupied homes free from industrial air pollution for five day changes with at least 50 residents.",
    "Industry",
  ],
  [
    "square",
    "A town worth walking",
    "park",
    500,
    3,
    2500,
    "Keep 500 residents, 70% satisfaction and no overloaded local streets for three consecutive days. Claim to unlock Clocktower Square in Outdoors.",
    "Traffic",
  ],
  [
    "festival",
    "A night to remember",
    "lamp",
    3000,
    1,
    8000,
    "Host a festival with guests and no crowd trouble.",
    "Festivals",
  ],
].map(([id, title, icon, unlock, target, reward, description, action]) => ({
  id,
  title,
  icon,
  unlock,
  target,
  reward,
  description,
  action,
}));

export function dayGoals(s) {
  if (s.goalDay === s.day) return;
  const consecutive = s.goalDay === s.day - 1;
  s.goalDay = s.day;
  const occupied = s.objects.filter((o) => o.units && o.population > 0);
  const count = occupied.reduce((n, o) => n + o.population, 0);
  const served = (o) =>
    ["water", "solar"].every((t) => {
      const supply = o.supplies?.[t];
      return supply?.need > 0 && supply.received >= supply.need;
    });
  const streak = (old, ok) => (ok ? 1 + (consecutive ? old || 0 : 0) : 0);
  const streets = s.objects.filter(o => o.type === "road" && !o.highway && o.cond);
  s.squareDays = streak(s.squareDays, count >= 500 && s.satisfaction >= 70 &&
    streets.length > 0 && streets.every(o => !(o.load > 100)));
  s.servedDays = streak(s.servedDays, count >= 8 && occupied.every(served));
  s.cleanDays = streak(
    s.cleanDays,
    count >= 50 && occupied.every((o) => o.environment?.air === 0),
  );
}

export function progress(s, residents, connected) {
  const values = {
    link: +connected,
    lease: 0,
    park: 0,
    jobs: 0,
    supply: s.servedDays || 0,
    wishes: s.favours || 0,
    rides: 0,
    profit: 0,
    school: 0,
    clean: s.cleanDays || 0,
    square: s.squareDays || 0,
    festival: s.successfulFestivals || 0,
  };
  for (const o of s.objects) {
    if (o.units)
      for (const u of o.units) if (u.occupied || u.locals) values.lease++;
    if (o.type === "park") values.park += o.visits || 0;
    values.jobs += o.localStaff || 0;
    values.school += o.graduates || 0;
  }
  for (const p of residents) if (p.job || p.regionalJob) values.jobs++;
  for (const l of s.lines || []) values.rides += l.trips || 0;
  for (const month of s.statements || []) {
    if (month.net <= 0) break;
    values.profit++;
  }
  const awards = (s.awards ??= {});
  return goals.map((g) => {
    const unlocked = (s.peak || 0) >= g.unlock;
    if (unlocked && values[g.id] >= g.target && !awards[g.id])
      awards[g.id] = { day: s.day };
    const award = awards[g.id];
    return {
      ...g,
      unlocked,
      value: award ? g.target : Math.min(g.target, values[g.id]),
      earned: !!award,
      paid: !!award?.paid,
    };
  });
}
export function claim(s, id) {
  const g = goals.find((g) => g.id === id);
  const award = s.awards?.[id];
  if (!g || !award || award.paid) return 0;
  award.paid = true;
  s.money += g.reward;
  return g.reward;
}

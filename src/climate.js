export const daySeconds = 240;
export const seasons = ["Spring", "Summer", "Autumn", "Winter", "Monsoon", "Frost"];
// Season IDs remain stable for saved reports, crop yields and tree palettes.
// Rotate through each calendar once per three years, varying the order.
const calendars = [
  [[0,3],[1,3],[2,3],[3,3]],
  [[0,3],[1,2],[4,2],[2,2],[3,3]],
  [[0,2],[1,2],[4,2],[2,2],[5,2],[3,2]]
];
const years=new Map();
export function calendar(day=1){
  day=Math.max(1,Math.floor(day));
  const y=Math.floor((day-1)/360);
  let months=years.get(y);
  if(!months){
    const cycle=Math.floor(y/3);
    const offset=cycle===0?2:Math.floor(roll(cycle)*3);
    const schedule=calendars[(y+offset)%3];
    months=[];
    for(const [id,length] of schedule){
      const start=y*360+months.length*30+1;
      const period={id,name:seasons[id],year:y+1,count:schedule.length,
        month:months.length+1,start,end:start+length*30,days:length*30};
      for(let i=0;i<length;i++) months.push(period);
    }
    if(years.size>=4) years.delete(years.keys().next().value);
    years.set(y,months);
  }
  return months[Math.floor(((day-1)%360)/30)];
}
export const seasonIndex=day=>calendar(day).id;
export const advice=[
  "Staff farms and build Farm storage on the same road network as shops. Check water supplies before summer.",
  "Heat cuts water capacity by 25%. Install drip irrigation before summer to halve field demand. Rest at midday.",
  "Peak harvest. Expand farm storage and choose Keep for shops to build winter reserves.",
  "Harvests pause. Keep storage connected to shops. Solar capacity halves. Snowplows clear streets from 05:00 to 07:00.",
  "Long rains can flood streets. Check sewer pump capacity.",
  "Crops slow down. Check stored grain and add power capacity before winter."
];
export function warning(s){
  const period=calendar(s.day);
  const next=calendar(period.end);
  const left=period.end-s.day;
  return {period,next,left,ready:left<=7,announced:s.announcedSeason===next.start};
}
export function announce(s){
  const w=warning(s);
  if(!w.ready || w.announced) return false;
  s.announcedSeason=w.next.start;
  return true;
}
export function preparing(s,home){
  const days=calendar(s.day).end-s.day;
  return days<=(s.announcedSeason===s.day+days?7:2) &&
    home.pantryUntil!==s.day+days+6;
}
export const wet = (weather) => weather === "Rain" || weather === "Snow";
export const symbols = {
  Clear: "☀",
  Cloudy: "☁",
  Rain: "☂",
  Snow: "❄",
  Fog: "≋",
};
function roll(seed) {
  const raw = Math.sin((seed + 39) * 73.19) * 43878.31;
  return raw - Math.floor(raw);
}

// Generate a season at a time. Even the closest two fronts have a
// complete dry calendar day between them, including at season boundaries.
const showers = new Map();
function rainWindow(day) {
  const {start:first,days:seasonDays}=calendar(day);
  const season = seasonIndex(day);
  if (!showers.has(first)) {
    const fronts = new Map();
    const minGap = [3, 5, 3, 0, 1, 4][season];
    const variation = [4, 6, 3, 0, 1, 4][season];
    let date = first + 1 + Math.floor(roll(first * 37) * minGap);
    while (date < first + seasonDays - 1) {
      const start = Math.floor(roll(date * 37 + 1) * 24);
      const length = 1 + Math.floor(roll(date * 37 + 2) ** 2 * 6);
      fronts.set(date, [start, start + length]);
      date += minGap + Math.floor(roll(date * 37 + 3) * variation);
    }
    if (showers.size >= 4) showers.delete(showers.keys().next().value);
    showers.set(first, fronts);
  }
  const fronts = showers.get(first);
  return fronts.get(day) ?? fronts.get(day - 1)?.map(h => h - 24)
    ?? fronts.get(day + 1)?.map(h => h + 24);
}

export function forecast(day, hour) {
  const season = seasonIndex(day);
  const front = (day - 1) * 4 + Math.floor(hour / 6);
  const skyRoll = roll(front);
  if (day === 1) return "Clear";
  if (season === 3) {
    if (day === calendar(day).start && hour < 12) return "Snow";
    if (hour < 12 && skyRoll < 0.09) return "Fog";
    if (skyRoll < 0.44) return "Snow";
    return skyRoll < 0.73 ? "Cloudy" : "Clear";
  }
  if(season===4){
    if(roll(day*43)<.14) return skyRoll<.6?"Cloudy":"Clear";
    const start=Math.floor(roll(day*37)*8);
    const end=start+9+Math.floor(roll(day*37+1)*8);
    return hour>=start && hour<end ? "Rain" : skyRoll<.84?"Cloudy":"Clear";
  }
  const window = rainWindow(day);
  if (window) {
    const [start, end] = window;
    if (hour >= start && hour < end) return "Rain";
    if (hour >= start - 2 && hour < end + 2) return "Cloudy";
  }
  if (hour < 12 && skyRoll < 0.075) return "Fog";
  return skyRoll < [0.32, 0.19, 0.42, 0, 0, .54][season] ? "Cloudy" : "Clear";
}

// List changes so a brief shower between six-hour readings is visible.
export function outlook(day, clock, current = forecast(day, clock)) {
  const changes = [];
  for (let i = 1; i <= 24; i++) {
    const hour = Math.floor(clock) + i;
    const tomorrow = hour >= 24;
    const weather = forecast(day + Number(tomorrow), hour % 24);
    if (weather !== current) {
      changes.push({ hour: hour % 24, tomorrow, weather });
      current = weather;
    }
  }
  return changes;
}
export function sky(day, hour, weather = forecast(day, hour)) {
  const i = seasonIndex(day),
    season = seasons[i];
  const span = [12,14.5,11,8,12,9.5][i];
  const sunrise = 12 - span / 2,
    sunset = 12 + span / 2;
  const angle = Math.max(-Math.PI/2,Math.min(1.5*Math.PI,(Math.PI * (hour - sunrise)) / span));
  const elevation = hour<sunrise || hour>sunset ? -Math.min(1,Math.max(sunrise-hour,hour-sunset)*.4) : Math.sin(angle);
  const light = Math.min(1, Math.max(0, 0.5 + elevation * 1.55));
  const warm = Math.max(0, 1 - Math.abs(elevation - 0.07) * 2.9);
  const phase =
    hour < sunrise - 1 || hour > sunset + 1
      ? "Night"
      : hour < 10
        ? "Morning"
        : hour > sunset - 2
          ? "Evening"
          : "Day";
  const temperature = Math.round(
    [17, 34, 15, -6, 26, 5][i] +
      5 * Math.cos(((hour - 14) * Math.PI) / 12) -
      (wet(weather) ? 3 : 0),
  );
  return { season, sunrise, sunset, angle, light, warm, phase, temperature };
}

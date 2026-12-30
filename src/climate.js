export const seasonDays = 30;
export const daySeconds = 240;
// Keep the calendar independent of economy rolls, frame rate and reloads.
export const seasons = ["Spring", "Summer", "Autumn", "Winter"];
export const seasonIndex = (day) => Math.floor((day - 1) / seasonDays) % 4;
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
  const first = day - (day - 1) % seasonDays;
  const season = seasonIndex(day);
  if (!showers.has(first)) {
    const calendar = new Map();
    const minGap = [3, 5, 3][season];
    const variation = [4, 6, 3][season];
    let date = first + 1 + Math.floor(roll(first * 37) * minGap);
    while (date < first + seasonDays - 1) {
      const start = Math.floor(roll(date * 37 + 1) * 24);
      const length = 1 + Math.floor(roll(date * 37 + 2) ** 2 * 6);
      calendar.set(date, [start, start + length]);
      date += minGap + Math.floor(roll(date * 37 + 3) * variation);
    }
    if (showers.size >= 4) showers.delete(showers.keys().next().value);
    showers.set(first, calendar);
  }
  const calendar = showers.get(first);
  return calendar.get(day) ?? calendar.get(day - 1)?.map(h => h - 24)
    ?? calendar.get(day + 1)?.map(h => h + 24);
}

export function forecast(day, hour) {
  const season = seasonIndex(day);
  const front = (day - 1) * 4 + Math.floor(hour / 6);
  const skyRoll = roll(front);
  if (day === 1) return "Clear";
  if (season === 3) {
    if (day % seasonDays === 1 && hour < 12) return "Snow";
    if (hour < 12 && skyRoll < 0.09) return "Fog";
    if (skyRoll < 0.44) return "Snow";
    return skyRoll < 0.73 ? "Cloudy" : "Clear";
  }
  const window = rainWindow(day);
  if (window) {
    const [start, end] = window;
    if (hour >= start && hour < end) return "Rain";
    if (hour >= start - 2 && hour < end + 2) return "Cloudy";
  }
  if (hour < 12 && skyRoll < 0.075) return "Fog";
  return skyRoll < [0.32, 0.19, 0.42][season] ? "Cloudy" : "Clear";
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
  const span = 12 + 2.3 * Math.sin(((day - 1) * Math.PI) / (2 * seasonDays));
  const sunrise = 12 - span / 2,
    sunset = 12 + span / 2;
  const angle = (Math.PI * (hour - sunrise)) / span;
  const elevation = Math.sin(angle);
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
    [14, 27, 13, -4][i] +
      5 * Math.cos(((hour - 14) * Math.PI) / 12) -
      (wet(weather) ? 3 : 0),
  );
  return { season, sunrise, sunset, angle, light, warm, phase, temperature };
}

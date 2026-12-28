export const seasonDays = 30;
export const daySeconds = 240;
// One budget month per season. Forecasts and reloads use the same six-hour
// weather front without consuming any random rolls from the economy.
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
export function forecast(day, hour) {
  const season = seasonIndex(day),
    front = (day - 1) * 4 + Math.floor(hour / 6);
  const raw = Math.sin((front + 39) * 73.19) * 43878.31;
  const roll = raw - Math.floor(raw);
  if (day === 1 && hour < 18) return "Clear";
  if (season === 3 && day % seasonDays === 1 && hour < 12) return "Snow";
  if (hour < 12 && roll < 0.09) return "Fog";
  if (roll < [0.34, 0.17, 0.37, 0.44][season])
    return season === 3 ? "Snow" : "Rain";
  return roll < [0.58, 0.34, 0.68, 0.73][season] ? "Cloudy" : "Clear";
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

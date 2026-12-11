// src/utils/weatherApi.js — Open-Meteo forecast + air quality, WMO code table, travel tips.

// WMO weather interpretation codes: [label, day icon, night icon]
const WMO = {
  0: ["Clear sky", "☀️", "🌙"], 1: ["Mainly clear", "🌤️", "🌙"], 2: ["Partly cloudy", "⛅", "☁️"], 3: ["Overcast", "☁️", "☁️"],
  45: ["Fog", "🌫️", "🌫️"], 48: ["Rime fog", "🌫️", "🌫️"],
  51: ["Light drizzle", "🌦️", "🌧️"], 53: ["Moderate drizzle", "🌦️", "🌧️"], 55: ["Dense drizzle", "🌧️", "🌧️"],
  56: ["Light freezing drizzle", "🌧️", "🌧️"], 57: ["Dense freezing drizzle", "🌧️", "🌧️"],
  61: ["Slight rain", "🌦️", "🌧️"], 63: ["Moderate rain", "🌧️", "🌧️"], 65: ["Heavy rain", "🌧️", "🌧️"],
  66: ["Light freezing rain", "🌧️", "🌧️"], 67: ["Heavy freezing rain", "🌧️", "🌧️"],
  71: ["Slight snow", "🌨️", "🌨️"], 73: ["Moderate snow", "❄️", "❄️"], 75: ["Heavy snow", "❄️", "❄️"], 77: ["Snow grains", "❄️", "❄️"],
  80: ["Slight rain showers", "🌦️", "🌧️"], 81: ["Moderate rain showers", "🌧️", "🌧️"], 82: ["Violent rain showers", "⛈️", "⛈️"],
  85: ["Slight snow showers", "🌨️", "🌨️"], 86: ["Heavy snow showers", "❄️", "❄️"],
  95: ["Thunderstorm", "⛈️", "⛈️"], 96: ["Thunderstorm, slight hail", "⛈️", "⛈️"], 99: ["Thunderstorm, heavy hail", "⛈️", "⛈️"],
};
export function describeWeather(code, isDay = true) {
  const w = WMO[code];
  return w ? { label: w[0], icon: isDay ? w[1] : w[2] } : { label: "Unknown", icon: "🌡️" };
}

export function aqiInfo(aqi) {
  if (aqi == null) return { label: "n/a", tone: "mute" };
  if (aqi <= 50) return { label: "Good", tone: "good" };
  if (aqi <= 100) return { label: "Moderate", tone: "ok" };
  if (aqi <= 150) return { label: "Unhealthy for sensitive groups", tone: "warn" };
  if (aqi <= 200) return { label: "Unhealthy", tone: "bad" };
  if (aqi <= 300) return { label: "Very unhealthy", tone: "bad" };
  return { label: "Hazardous", tone: "bad" };
}

async function fetchJson(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchWeather(lat, lng, signal) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&timezone=auto&forecast_days=7` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,wind_gusts_10m,uv_index` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max`;
  const d = await fetchJson(url, signal);

  const h = d.hourly || {};
  const hourlyByDate = {};
  (h.time || []).forEach((t, i) => {
    const [date, time] = t.split("T");
    (hourlyByDate[date] = hourlyByDate[date] || []).push({
      time,
      hour: parseInt(time.slice(0, 2), 10),
      temp: h.temperature_2m?.[i],
      feels: h.apparent_temperature?.[i],
      humidity: h.relative_humidity_2m?.[i],
      pop: h.precipitation_probability?.[i],
      code: h.weather_code?.[i],
      wind: h.wind_speed_10m?.[i],
      gust: h.wind_gusts_10m?.[i],
      uv: h.uv_index?.[i],
    });
  });

  const dl = d.daily || {};
  const daily = (dl.time || []).map((date, i) => ({
    date,
    code: dl.weather_code?.[i],
    max: dl.temperature_2m_max?.[i],
    min: dl.temperature_2m_min?.[i],
    sunrise: dl.sunrise?.[i],
    sunset: dl.sunset?.[i],
    uv: dl.uv_index_max?.[i],
    rain: dl.precipitation_sum?.[i],
    pop: dl.precipitation_probability_max?.[i],
    wind: dl.wind_speed_10m_max?.[i],
  }));

  return {
    current: d.current || {},
    daily,
    hourlyByDate,
    timezone: d.timezone,
    tzAbbr: d.timezone_abbreviation,
    elevation: d.elevation,
    lat: d.latitude,
    lng: d.longitude,
    // "today" in the PLACE's own timezone (fixes the old UTC-date bug)
    today: (d.current?.time || daily[0]?.date || "").slice(0, 10),
  };
}

export async function fetchAirQuality(lat, lng, signal) {
  const d = await fetchJson(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=us_aqi,pm10,pm2_5,ozone,nitrogen_dioxide&timezone=auto`,
    signal
  );
  const c = d.current;
  if (!c) return null;
  return { aqi: c.us_aqi, pm25: c.pm2_5, pm10: c.pm10, o3: c.ozone, no2: c.nitrogen_dioxide };
}

export function travelTips(w) {
  const t = (w?.daily || []).slice(0, 7);
  if (!t.length) return [];
  const max = Math.max(...t.map((d) => d.max ?? -99));
  const min = Math.min(...t.map((d) => d.min ?? 99));
  const pop = Math.max(...t.map((d) => d.pop ?? 0));
  const uv = Math.max(...t.map((d) => d.uv ?? 0));
  const wind = Math.max(...t.map((d) => d.wind ?? 0));
  const tips = [];
  if (max >= 32) tips.push("🥵 Hot days ahead — carry water and wear breathable clothing.");
  else if (max <= 8) tips.push("🧥 A cold week — pack a warm jacket, gloves and layers.");
  else if (min < 10) tips.push("🧣 Cool mornings and evenings — bring a light jacket.");
  else tips.push("😎 Comfortable temperatures — light clothes will do.");
  if (pop >= 50) tips.push("☔ Good chance of rain this week — bring an umbrella.");
  if (uv >= 6) tips.push("🧴 High UV — use sunscreen and sunglasses.");
  if (wind >= 40) tips.push("💨 Strong winds expected on some days.");
  return tips;
}

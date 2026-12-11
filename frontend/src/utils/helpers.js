// src/utils/helpers.js — shared, dependency-free helpers

export function safeParse(raw, fallback) {
  try {
    if (raw === null || raw === undefined || raw === "undefined") return fallback;
    const v = JSON.parse(raw);
    return v === null || v === undefined ? fallback : v;
  } catch {
    return fallback;
  }
}
export const load = (key, fallback) => {
  try { return safeParse(localStorage.getItem(key), fallback); } catch { return fallback; }
};
export const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode / quota */ }
};

export const cn = (...a) => a.filter(Boolean).join(" ");
export const toArray = (x) =>
  Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : x == null ? [] : [x];

export function fmtNumber(n, digits = 1) {
  if (typeof n !== "number" || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en", {
    notation: Math.abs(n) >= 1e6 ? "compact" : "standard",
    maximumFractionDigits: digits,
  }).format(n);
}
export const fmtFull = (n) =>
  typeof n === "number" && !Number.isNaN(n) ? new Intl.NumberFormat("en").format(Math.round(n)) : "—";
export const fmtArea = (km2) => (typeof km2 === "number" && km2 > 0 ? `${fmtFull(km2)} km²` : "—");
export const density = (pop, area) => (pop > 0 && area > 0 ? pop / area : null);

export const localDay = (d = new Date()) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
export const dayIndex = (d = new Date()) =>
  Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const sample = (arr, n, exclude = []) => shuffle(arr.filter((x) => !exclude.includes(x))).slice(0, n);

export function flagEmoji(cc) {
  if (!cc || cc.length !== 2) return "🏳️";
  return String.fromCodePoint(...cc.toUpperCase().split("").map((c) => 127397 + c.charCodeAt(0)));
}

export function decodeHTML(text = "") {
  if (typeof document === "undefined") return text;
  const t = document.createElement("textarea");
  t.innerHTML = text;
  return t.value;
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const DIRS = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
export const compass = (deg) => (typeof deg === "number" ? DIRS[Math.round(deg / 22.5) % 16] : "");

export function timeShort(iso) {
  return typeof iso === "string" && iso.length >= 16 ? iso.slice(11, 16) : "—";
}
export function weekday(dateStr, long = false) {
  const d = new Date(`${dateStr}T12:00:00`);
  return d.toLocaleDateString("en", { weekday: long ? "long" : "short" });
}

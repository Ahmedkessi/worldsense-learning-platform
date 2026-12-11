// src/hooks/ExplorerContext.jsx — retention layer: recents, compare list, points, streak, badges, units.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { load, save, localDay } from "../utils/helpers";
import { BADGES } from "../utils/geoData";
import "../components/HomePageComponents/styles.css";

const KEY = "ws_explorer_v1";
const EMPTY_STATS = { points: 0, explored: {}, weather: 0, videos: 0, gallery: 0, challenges: 0, saves: 0, streak: 0, best: 0, lastDay: "" };

function initial() {
  const s = load(KEY, {});
  return {
    recents: Array.isArray(s.recents) ? s.recents : [],
    compare: Array.isArray(s.compare) ? s.compare : [],
    units: s.units === "imperial" ? "imperial" : "metric",
    badges: Array.isArray(s.badges) ? s.badges : [],
    stats: { ...EMPTY_STATS, ...(s.stats || {}), explored: { ...(s.stats?.explored || {}) } },
  };
}

const ExplorerContext = createContext();

export function ExplorerProvider({ children }) {
  const [data, setData] = useState(initial);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  useEffect(() => { save(KEY, data); }, [data]);

  const showToast = useCallback((text) => {
    setToast({ id: Date.now(), text });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  // unlock badges when stats change
  useEffect(() => {
    const earned = BADGES.filter((b) => b.test(data.stats)).map((b) => b.id);
    const fresh = earned.filter((id) => !data.badges.includes(id));
    if (!fresh.length) return;
    setData((d) => ({ ...d, badges: [...new Set([...d.badges, ...fresh])] }));
    const b = BADGES.find((x) => x.id === fresh[0]);
    showToast(`${b.icon} Badge unlocked: ${b.title}`);
  }, [data.stats, data.badges, showToast]);

  const addPoints = useCallback((pts, label) => {
    setData((d) => ({ ...d, stats: { ...d.stats, points: d.stats.points + pts } }));
    if (label) showToast(`+${pts} Explorer Points · ${label}`);
  }, [showToast]);

  const markEvent = useCallback((type) => {
    const map = { weather: ["weather", 2], video: ["videos", 5], gallery: ["gallery", 2], challenge: ["challenges", 0], save: ["saves", 25] };
    const m = map[type];
    if (!m) return;
    setData((d) => ({ ...d, stats: { ...d.stats, [m[0]]: (d.stats[m[0]] || 0) + 1, points: d.stats.points + m[1] } }));
  }, []);

  const recordVisit = useCallback((c) => {
    if (!c?.name) return;
    const id = c.cca3 || c.name;
    const today = localDay();
    const yesterday = localDay(new Date(Date.now() - 864e5));
    setData((d) => {
      const isNew = !d.stats.explored[id];
      let streak = d.stats.streak;
      if (d.stats.lastDay !== today) streak = d.stats.lastDay === yesterday ? streak + 1 : 1;
      const recents = [
        { id, name: c.name, flag: c.flagPng, emoji: c.flagEmoji, cca3: c.cca3, at: Date.now() },
        ...d.recents.filter((r) => r.id !== id),
      ].slice(0, 8);
      return {
        ...d,
        recents,
        stats: {
          ...d.stats,
          explored: { ...d.stats.explored, [id]: true },
          points: d.stats.points + (isNew ? 10 : 0),
          streak,
          best: Math.max(d.stats.best, streak),
          lastDay: today,
        },
      };
    });
  }, []);

  const toggleCompare = useCallback((c) => {
    if (!c?.name) return;
    const id = c.cca3 || c.name;
    const exists = data.compare.some((x) => x.id === id);
    if (!exists && data.compare.length >= 3) {
      showToast("Compare is full — remove a country first (max 3).");
      return;
    }
    setData((d) => ({
      ...d,
      compare: exists
        ? d.compare.filter((x) => x.id !== id)
        : [...d.compare, {
            id, name: c.name, flag: c.flagPng, emoji: c.flagEmoji, capital: c.capital?.[0] || "",
            continent: c.continent, population: c.population, area: c.area, density: c.density,
            languages: c.languages || [], currencies: (c.currencies || []).map((x) => x.name || x.code),
            timezones: (c.timezones || []).length,
          }],
    }));
    showToast(exists ? `${c.name} removed from compare` : `${c.name} added to compare`);
  }, [data.compare, showToast]);

  const removeCompare = useCallback((id) => setData((d) => ({ ...d, compare: d.compare.filter((x) => x.id !== id) })), []);
  const clearCompare = useCallback(() => setData((d) => ({ ...d, compare: [] })), []);
  const setUnits = useCallback((units) => setData((d) => ({ ...d, units })), []);

  const value = useMemo(
    () => ({
      recents: data.recents, compare: data.compare, units: data.units, stats: data.stats, badges: data.badges,
      recordVisit, toggleCompare, removeCompare, clearCompare, setUnits, addPoints, markEvent, showToast,
    }),
    [data, recordVisit, toggleCompare, removeCompare, clearCompare, setUnits, addPoints, markEvent, showToast]
  );

  return (
    <ExplorerContext.Provider value={value}>
      {children}
      {toast && <div className="ws-toast" key={toast.id} role="status">{toast.text}</div>}
    </ExplorerContext.Provider>
  );
}

export function useExplorer() {
  const ctx = useContext(ExplorerContext);
  if (ctx === undefined) throw new Error("useExplorer was used outside ExplorerProvider (LocationProvider already includes it).");
  return ctx;
}

import { useEffect, useState } from "react";
import { Compass, Flame, Map as MapIcon, Shuffle, Star, Trophy, Heart } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import { useExplorer } from "../../hooks/ExplorerContext";
import { fetchCountryByCode } from "../../utils/countryApi";
import { BADGES, FEATURED, REGIONS } from "../../utils/geoData";
import { dayIndex, flagEmoji } from "../../utils/helpers";
import { formatPopulation } from "./formatPop";
import "./styles.css";

const STEPS = [
  { icon: <Compass size={20} />, t: "1 · Discover", d: "Search a country or tap the map to open its profile." },
  { icon: <Star size={20} />, t: "2 · Explore", d: "Weather, photos, videos in 12 categories, currency and more." },
  { icon: <Heart size={20} />, t: "3 · Save", d: "Rate it, tag it and add it to your Favourites." },
  { icon: <Trophy size={20} />, t: "4 · Play & Learn", d: "Take Geo Challenges, earn points and unlock badges." },
];

function WelcomePanel() {
  const { selectByCode, pickRandom, detectLocation } = useLocation();
  const { recents, stats, badges } = useExplorer();
  const [region, setRegion] = useState("Asia");
  const [cod, setCod] = useState(null);
  const feat = FEATURED[dayIndex() % FEATURED.length];

  useEffect(() => {
    const ctrl = new AbortController();
    fetchCountryByCode(feat.c, ctrl.signal).then((c) => !ctrl.signal.aborted && setCod(c)).catch(() => {});
    return () => ctrl.abort();
  }, [feat.c]);

  const explored = Object.keys(stats.explored).length;

  return (
    <div className="ws-welcome">
      <div className="ws-stats-strip">
        <div><b>{explored}</b><span>Countries explored</span></div>
        <div><b>{stats.points}</b><span>Explorer points</span></div>
        <div><b><Flame size={16} /> {stats.streak}</b><span>Day streak</span></div>
        <div><b>{badges.length}/{BADGES.length}</b><span>Badges</span></div>
      </div>

      <div className="ws-grid-2">
        <article className="ws-card ws-cod">
          <p className="ws-eyebrow">⭐ Country of the day</p>
          <div className="ws-cod-row">
            {cod?.flagPng ? <img src={cod.flagPng} alt="" /> : <span className="ws-emoji-big">{flagEmoji(feat.c)}</span>}
            <div>
              <h3 className="ws-h">{cod?.name || feat.n}</h3>
              <p className="ws-dim">{cod ? `${cod.capital[0] || "—"} · ${cod.continent || cod.region} · ${formatPopulation(cod.population)} people` : "Loading…"}</p>
            </div>
          </div>
          <button className="ws-btn ws-btn-primary" onClick={() => selectByCode(feat.c)}>Explore {feat.n}</button>
        </article>

        <article className="ws-card">
          <p className="ws-eyebrow">🚀 Quick start</p>
          <div className="ws-quick">
            <button className="ws-btn" onClick={detectLocation}>📍 My location</button>
            <button className="ws-btn" onClick={pickRandom}><Shuffle size={14} /> Surprise me</button>
          </div>
          {recents.length > 0 && (
            <>
              <p className="ws-label">Continue exploring</p>
              <div className="ws-chips">
                {recents.slice(0, 6).map((r) => (
                  <button key={r.id} className="ws-chip" onClick={() => (r.cca3 ? selectByCode(r.cca3) : null)}>
                    {r.emoji || "🏳️"} {r.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </article>
      </div>

      <article className="ws-card">
        <p className="ws-eyebrow">🗺️ Popular destinations</p>
        <div className="ws-tabs">
          {REGIONS.map((r) => (
            <button key={r} className={region === r ? "on" : ""} onClick={() => setRegion(r)}>{r}</button>
          ))}
        </div>
        <div className="ws-chips">
          {FEATURED.filter((f) => f.r === region).map((f) => (
            <button key={f.c} className="ws-chip" onClick={() => selectByCode(f.c)}>{flagEmoji(f.c)} {f.n}</button>
          ))}
        </div>
      </article>

      <article className="ws-card">
        <p className="ws-eyebrow"><MapIcon size={14} /> How WorldSense works</p>
        <div className="ws-steps">
          {STEPS.map((s) => (
            <div key={s.t} className="ws-step">{s.icon}<b>{s.t}</b><span>{s.d}</span></div>
          ))}
        </div>
      </article>

      <article className="ws-card">
        <p className="ws-eyebrow">🏅 Badges</p>
        <div className="ws-badges">
          {BADGES.map((b) => (
            <div key={b.id} className={`ws-badge ${badges.includes(b.id) ? "on" : ""}`} title={b.desc}>
              <span>{b.icon}</span><b>{b.title}</b><small>{b.desc}</small>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}

export default WelcomePanel;

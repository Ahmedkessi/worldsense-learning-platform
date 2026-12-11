import { useMemo } from "react";
import { WORLD_COUNTRIES } from "../../utils/geoData";
import "./styles.css";

function StatsBar({ list }) {
  const s = useMemo(() => {
    const visited = list.filter((c) => c.visited === "yes").length;
    const wish = list.filter((c) => c.hopeToVisit === "yes").length;
    const rated = list.filter((c) => c.rating > 0);
    const avg = rated.length ? rated.reduce((a, c) => a + c.rating, 0) / rated.length : 0;
    const top = [...rated].sort((a, b) => b.rating - a.rating)[0];
    const learning = list.filter((c) => c.status && c.status !== "notLearned").length;
    const byCont = {};
    list.forEach((c) => { if (c.continent) byCont[c.continent] = (byCont[c.continent] || 0) + 1; });
    return { visited, wish, avg, top, learning, byCont: Object.entries(byCont).sort((a, b) => b[1] - a[1]) };
  }, [list]);

  const maxC = Math.max(1, ...s.byCont.map((x) => x[1]));
  const pct = (s.visited / WORLD_COUNTRIES) * 100;

  return (
    <section className="fv-stats" aria-label="Your travel stats">
      <div className="fv-stat"><b>{list.length}</b><span>Saved</span></div>
      <div className="fv-stat"><b>{s.visited}</b><span>Visited</span></div>
      <div className="fv-stat"><b>{s.wish}</b><span>Want to visit</span></div>
      <div className="fv-stat"><b>{s.avg ? s.avg.toFixed(1) : "—"}</b><span>Avg. rating</span></div>
      <div className="fv-stat"><b>{s.learning}</b><span>Learning</span></div>

      <div className="fv-stat fv-wide">
        <span>🌍 World explored: {s.visited}/{WORLD_COUNTRIES} countries ({pct < 1 && s.visited ? "<1" : pct.toFixed(1)}%)</span>
        <div className="fv-bar"><i style={{ width: `${Math.max(pct, s.visited ? 1.5 : 0)}%` }} /></div>
        {s.top && <span className="fv-best">🏆 Top rated: <b>{s.top.name}</b> ({s.top.rating}/10)</span>}
      </div>

      {s.byCont.length > 0 && (
        <div className="fv-stat fv-wide">
          <span>By continent</span>
          <div className="fv-cont">
            {s.byCont.map(([n, v]) => (
              <div key={n}><em>{n}</em><div className="fv-bar"><i style={{ width: `${(v / maxC) * 100}%` }} /></div><b>{v}</b></div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default StatsBar;

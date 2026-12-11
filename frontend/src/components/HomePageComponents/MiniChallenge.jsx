import { useEffect, useState } from "react";
import { useLocation } from "../../hooks/LocationContext";
import { useExplorer } from "../../hooks/ExplorerContext";
import { CAPITAL_POOL, CONTINENTS, LANG_POOL } from "../../utils/geoData";
import { fmtNumber, sample, shuffle } from "../../utils/helpers";
import "./styles.css";

function build(c) {
  const qs = [];
  const opts = (right, pool) => shuffle([right, ...sample(pool, 3, [right])]);

  if (c.capital[0]) qs.push({ q: `What is the capital of ${c.name}?`, a: c.capital[0], o: opts(c.capital[0], CAPITAL_POOL) });

  const cont = c.continent || c.region;
  if (cont) {
    const pool = cont === "Americas" ? ["Americas", "Africa", "Asia", "Europe", "Oceania"] : CONTINENTS;
    qs.push({ q: `On which continent is ${c.name}?`, a: cont, o: opts(cont, pool) });
  }
  if (c.languages[0]) {
    const lang = c.languages[0];
    qs.push({ q: `Which of these is an official language of ${c.name}?`, a: lang, o: opts(lang, LANG_POOL.filter((l) => !c.languages.includes(l))) });
  }
  if (c.population) {
    const right = fmtNumber(c.population);
    const wrong = [0.15, 3.5, 9].map((m) => fmtNumber(c.population * m));
    qs.push({ q: `About how many people live in ${c.name}?`, a: right, o: shuffle([right, ...wrong]) });
  }
  if (c.driveSide) qs.push({ q: `On which side of the road do people drive in ${c.name}?`, a: c.driveSide, o: ["left", "right"] });
  else if (typeof c.landlocked === "boolean") qs.push({ q: `Is ${c.name} landlocked?`, a: c.landlocked ? "Yes" : "No", o: ["Yes", "No"] });

  return shuffle(qs).slice(0, 5);
}

function MiniChallenge() {
  const { country } = useLocation();
  const { addPoints, markEvent } = useExplorer();
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => { setStarted(false); setQs([]); setI(0); setPicked(null); setScore(0); setDone(false); }, [country?.name]);
  if (!country) return null;

  const start = () => { setQs(build(country)); setI(0); setScore(0); setPicked(null); setDone(false); setStarted(true); };
  const answer = (opt) => {
    if (picked !== null) return;
    setPicked(opt);
    if (opt === qs[i].a) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 < qs.length) { setI(i + 1); setPicked(null); return; }
    const finalScore = score;
    const pts = finalScore * 10 + (finalScore === qs.length ? 20 : 0);
    setDone(true);
    markEvent("challenge");
    // TODO XP: connect to your main quiz XP here, e.g. dispatch(addXP(pts))
    addPoints(pts, `Geo Challenge ${finalScore}/${qs.length}`);
  };

  return (
    <article className="ws-card ws-chal">
      <p className="ws-eyebrow">🧠 Geo Challenge</p>
      {!started ? (
        <div className="ws-cta">
          <p className="ws-dim">5 quick questions about {country.name}. Earn Explorer Points and unlock badges.</p>
          <button className="ws-btn ws-btn-primary" onClick={start}>Start challenge</button>
        </div>
      ) : qs.length < 2 ? (
        <p className="ws-dim">Not enough data to build a challenge for {country.name}.</p>
      ) : done ? (
        <div className="ws-cta">
          <p className="ws-score">{score}/{qs.length}</p>
          <p className="ws-dim">{score === qs.length ? "Perfect! 🏆 +20 bonus points" : score >= 3 ? "Nice work! 👏" : "Keep exploring and try again 💪"}</p>
          <button className="ws-btn ws-btn-primary" onClick={start}>Play again</button>
        </div>
      ) : (
        <>
          <div className="ws-bar"><i style={{ width: `${(i / qs.length) * 100}%` }} /></div>
          <p className="ws-q">{qs[i].q}</p>
          <div className="ws-opts">
            {qs[i].o.map((o) => (
              <button key={o} disabled={picked !== null} onClick={() => answer(o)}
                className={picked === null ? "" : o === qs[i].a ? "right" : o === picked ? "wrong" : "dim"}>{o}</button>
            ))}
          </div>
          {picked !== null && (
            <div className="ws-actions">
              <p className="ws-dim">{picked === qs[i].a ? "✅ Correct!" : `❌ Answer: ${qs[i].a}`}</p>
              <button className="ws-btn ws-btn-primary" onClick={next}>{i + 1 < qs.length ? "Next" : "Finish"}</button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

export default MiniChallenge;
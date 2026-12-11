import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ExternalLink, Pencil, Trash2, X } from "lucide-react";
import formatPopulation from "../../utils/formatPopulation";
import { TAGS } from "../../utils/geoData";
import { rateLabel } from "./CountryList";
import "./styles.css";

const VIBES = [["culture", "🎭 Culture"], ["food", "🍜 Food"], ["nature", "🏞️ Nature"], ["safety", "🛡️ Safety"]];
const PLAN = { soon: "This year", mid: "In 1–2 years", someday: "Someday" };

function safePop(n) {
  try { return formatPopulation(n) || "—"; } catch { return typeof n === "number" ? n.toLocaleString() : "—"; }
}

function CountryInfo({ country, onClose, onUpdate, onDelete }) {
  const navigate = useNavigate();
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState(null);
  const [full, setFull] = useState(false);

  useEffect(() => { setEdit(false); setDraft(null); setFull(false); }, [country?.id]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  if (!country) return null;
  const c = country;
  const startEdit = () => {
    setDraft({ rating: c.rating || 0, visited: c.visited || "no", hopeToVisit: c.hopeToVisit || "no", note: c.note || "", tags: c.tags || [] });
    setEdit(true);
  };
  const save = () => { onUpdate(c, draft); setEdit(false); };
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const desc = c.countryDescription || "";

  return (
    <div className="fv-modal" role="dialog" aria-modal="true" aria-label={c.name} onClick={onClose}>
      <div className="fv-panel" onClick={(e) => e.stopPropagation()}>
        <button className="fv-x" onClick={onClose} aria-label="Close"><X size={20} /></button>

        <div className="fv-top">
          <img src={c.flag} alt={`Flag of ${c.name}`} />
          <div>
            <h4 className="fv-title">{c.name} {c.flagEmoji}</h4>
            <p className="fv-meta">{[c.continent, c.region !== c.continent ? c.region : ""].filter(Boolean).join(" · ")}</p>
            {c.savedAt && <p className="fv-meta">Saved {new Date(c.savedAt).toLocaleDateString()}</p>}
          </div>
        </div>

        <div className="fv-info-grid">
          <p>Capital <span>{c.capital || "—"}</span></p>
          <p>Population <span>{safePop(c.population)}</span></p>
          <p>Languages <span>{(c.languages || []).join(", ") || "—"}</span></p>
          <p>Currency <span>{c.currency || "—"}</span></p>
        </div>

        {!edit ? (
          <>
            <div className="fv-my">
              <p className="fv-rated big">⭐ {c.rating || 0}/10 <em>{rateLabel(c.rating || 0)}</em></p>
              <div className="fv-badges">
                <span className={`fv-pill ${c.visited === "yes" ? "ok" : ""}`}>{c.visited === "yes" ? `✅ Visited${c.tripYear ? ` · ${c.tripYear}` : ""}` : "Not visited yet"}</span>
                <span className={`fv-pill ${c.hopeToVisit === "yes" ? "go" : ""}`}>{c.hopeToVisit === "yes" ? `✈️ Want to visit${c.plan ? ` · ${PLAN[c.plan] || ""}` : ""}${c.budget ? ` · ${c.budget}` : ""}` : "No plans to visit"}</span>
              </div>
              {(c.tags || []).length > 0 && <div className="fv-badges">{c.tags.map((t) => <span key={t} className="fv-pill">{t}</span>)}</div>}
            </div>

            {c.vibes && (
              <div className="fv-vibes">
                {VIBES.map(([k, l]) => (
                  <div key={k}><span>{l}</span><div className="fv-bar"><i style={{ width: `${((c.vibes[k] || 0) / 5) * 100}%` }} /></div><b>{c.vibes[k] || 0}/5</b></div>
                ))}
              </div>
            )}

            {(c.bucket || []).length > 0 && (
              <div className="fv-block"><p className="fv-h">🪣 Bucket list</p><ul>{c.bucket.map((b) => <li key={b}>{b}</li>)}</ul></div>
            )}
            {c.note && <div className="fv-block"><p className="fv-h">📝 My notes</p><p className="fv-note">{c.note}</p></div>}
            {desc && (
              <div className="fv-block">
                <p className="fv-h">About</p>
                <p className="fv-note">{full || desc.length < 300 ? desc : desc.slice(0, 300).trimEnd() + "…"}</p>
                {desc.length >= 300 && <button className="fv-link" onClick={() => setFull((f) => !f)}>{full ? "Show less" : "Read more"}</button>}
              </div>
            )}
            {(c.images || []).length > 0 && (
              <div className="fv-photos">{c.images.slice(0, 4).map((src, i) => <img key={i} src={src} alt="" loading="lazy" />)}</div>
            )}
            {(c.status && c.status !== "notLearned") && <p className="fv-meta">📚 Learning: {c.status} · score {c.score || 0} · accuracy {c.accuracy || 0}%</p>}

            <div className="fv-actions">
              <button className="fv-btn" onClick={startEdit}><Pencil size={14} /> Edit</button>
              <button className="fv-btn" onClick={() => navigate(`/?c=${encodeURIComponent(c.name)}`)}><ExternalLink size={14} /> Open on map</button>
              <button className="fv-btn danger" onClick={() => onDelete(c.id)}><Trash2 size={14} /> Remove</button>
            </div>
          </>
        ) : (
          <div className="fv-edit">
            <p className="fv-h">Rating: {draft.rating}/10</p>
            <div className="fv-rating-pick">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button key={n} className={draft.rating >= n ? "on" : ""} onClick={() => set("rating", n)} aria-label={`${n} stars`}>★</button>
              ))}
            </div>
            <div className="fv-row">
              <label>Visited
                <select value={draft.visited} onChange={(e) => set("visited", e.target.value)}><option value="yes">Yes</option><option value="no">No</option></select>
              </label>
              <label>Want to visit
                <select value={draft.hopeToVisit} onChange={(e) => set("hopeToVisit", e.target.value)}><option value="yes">Yes</option><option value="no">No</option></select>
              </label>
            </div>
            <p className="fv-h">Tags</p>
            <div className="fv-badges">
              {TAGS.map((t) => (
                <button key={t} className={`fv-pill btn ${draft.tags.includes(t) ? "on" : ""}`}
                  onClick={() => set("tags", draft.tags.includes(t) ? draft.tags.filter((x) => x !== t) : [...draft.tags, t])}>{t}</button>
              ))}
            </div>
            <p className="fv-h">Notes ({draft.note.length}/500)</p>
            <textarea value={draft.note} maxLength={500} onChange={(e) => set("note", e.target.value)} />
            <div className="fv-actions">
              <button className="fv-btn fv-btn-primary" onClick={save}><Check size={14} /> Save changes</button>
              <button className="fv-btn" onClick={() => setEdit(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CountryInfo;











//-------------------------------------------------------------
// import { useNavigate } from "react-router-dom";
// import "./styles.css";
// import formatPopulation from "../../utils/formatPopulation";
// import { useEffect } from "react";
// import { XSquare } from "lucide-react";


// function CountryInfo({country, url}) {
//   const navigate = useNavigate()

//   useEffect(function(){
//     if(!country && url) {
//       navigate();
//     }
//   }, [country, url])
  
//   if(!country) return;

//   function handleClose() {
//     navigate();
//   }


//  return(
//     <div className="info-page">
//       <div className="country-information">

//       <div className="top">
//         <img src={country.flag} alt={country.name} />
//         <p className="name">{country.name}</p>
//       </div>

//       <div className="middle">
//         <p>Continent: <span>{country?.continent || ``}</span></p>
//         <p>Capital: <span>{country?.capital || ``}</span></p>
//         <p>Population: <span>{formatPopulation(country?.population) || ``}</span></p>
//         <p>Languages: <span>{country?.languages.join(`, `) || ``}</span></p>
//         <p>Currency: <span>{country?.currency || ``}</span></p>
//       </div>

//      <div className="bottom">
//         <p className="rated">Rated: <span>⭐ {country.rating}/10</span></p>
//         <p>visited: <span>{country.visited}</span></p>
//         <p>want to visit: <span>{country.hopeToVisit}</span></p>
//      </div>
      
//       <div>
//         <XSquare className="absolute top-2 right-2 h-7 w-7 cursor-pointer" onClick={handleClose} />
//       </div>

//     </div>
//     </div>
//  )
// }

// export default CountryInfo;
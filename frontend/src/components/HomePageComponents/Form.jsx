import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addFavouriteCountry } from "../../features/QuizSlice";
import { useLocation } from "../../hooks/LocationContext";
import { useExplorer } from "../../hooks/ExplorerContext";
import StarRating from "../UI/StarRating";
import LoadingPageSpinner from "../UI/LoadingPageSpinner";
import { BUDGETS, PLANS, TAGS } from "../../utils/geoData";
import "./styles.css";

const VIBES = [["culture", "🎭 Culture"], ["food", "🍜 Food"], ["nature", "🏞️ Nature"], ["safety", "🛡️ Safety"]];
const YEARS = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);
const MAX_NOTE = 500;

const initialVibes = { culture: 3, food: 3, nature: 3, safety: 3 };

function Form({ favouritesPath = "/favourites" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { country, images, countryDescription } = useLocation();
  const { markEvent } = useExplorer();
  const saved = useSelector((s) => s.user.favouriteCountries) || [];

  const [visited, setVisited] = useState("");        // "yes" | "no"
  const [hopeToVisit, setHopeToVisit] = useState(""); // "yes" | "no"
  const [rating, setRating] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [note, setNote] = useState("");
  const [tags, setTags] = useState([]);
  const [year, setYear] = useState("");
  const [plan, setPlan] = useState("");
  const [budget, setBudget] = useState("");
  const [vibes, setVibes] = useState(initialVibes);
  const [bucket, setBucket] = useState([]);
  const [bucketText, setBucketText] = useState("");
  const [accErr, setAccErr] = useState("");
  const [err, setErr] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const already = useMemo(() => saved.some((d) => d?.name === country?.name), [saved, country?.name]);
  if (!country) return null;

  if (already || justSaved) {
    return (
      <article className="ws-card ws-saved">
        <LoadingPageSpinner spin={false} msg={justSaved ? `Saved ${country.name} ✨ (+25 Explorer Points)` : `You’ve already saved ${country.name} ✨`} type="small" />
        <button className="ws-btn" onClick={() => navigate(favouritesPath)}>View my Favourites →</button>
      </article>
    );
  }

  const toggleTag = (t) => setTags((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]));
  const addBucket = () => {
    const t = bucketText.trim();
    if (!t || bucket.length >= 5 || bucket.includes(t)) return;
    setBucket((b) => [...b, t]);
    setBucketText("");
  };

  function submit(e) {
    e.preventDefault();
    if (!localStorage.getItem("WorldWise_currentUser")) {
      setAccErr("You don't have a Quiz account yet! Go to QUIZ and create an account to save countries.");
      return;
    }
    setAccErr("");
    if (!visited || !hopeToVisit) {
      setErr("Please answer both questions (visited & future visit) before saving.");
      return;
    }
    setErr("");
   
    const currCountry = {
      // id: crypto.randomUUID().slice(0, 9),
      id: crypto?.randomUUID
        ? crypto.randomUUID().slice(0, 9)
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        
      // ---- original contract (other pages rely on these) ----
      name: country.name,
      capital: country.capital[0] || "",
      continent: country.continent,
      borders: country.borders,
      currency: country.currencies[0]?.name || "",
      languages: country.languages,
      flag: country.flagPng,
      population: country.population,
      visited,
      hopeToVisit,
      note: note.trim(),
      rating,
      images: (images || []).map((i) => (typeof i === "string" ? i : i.src)).filter(Boolean),
      countryDescription,
      // ---- new, richer fields ----
      cca3: country.cca3,
      region: country.region,
      area: country.area,
      latlng: country.latlng,
      flagEmoji: country.flagEmoji,
      tags,
      tripYear: visited === "yes" ? year : "",
      plan: hopeToVisit === "yes" ? plan : "",
      budget: hopeToVisit === "yes" ? budget : "",
      vibes,
      bucket,
      savedAt: new Date().toISOString(),
    };

    dispatch(addFavouriteCountry({ ...currCountry, status: "notLearned", accuracy: 0, score: 0 }));
    markEvent("save");
    setJustSaved(true);
  }

  const reset = () => {
    setVisited(""); setHopeToVisit(""); setRating(0); setNote(""); setTags([]); setYear(""); setPlan(""); setBudget("");
    setVibes(initialVibes); setBucket([]); setBucketText(""); setErr(""); setResetKey((k) => k + 1);
  };

  const YesNo = ({ value, onChange, label }) => (
    <div className="ws-field">
      <p className="ws-label">{label}</p>
      <div className="ws-seg ws-seg-lg">
        <button type="button" className={value === "yes" ? "on" : ""} onClick={() => onChange("yes")}>Yes</button>
        <button type="button" className={value === "no" ? "on" : ""} onClick={() => onChange("no")}>No</button>
      </div>
    </div>
  );

  return (
    <form className="ws-card ws-form" onSubmit={submit}>
      <p className="ws-eyebrow">❤️ Save this country</p>
      <h2 className="ws-h">Make {country.name} part of your journey</h2>
      <p className="ws-dim">Rate it, tag it and add it to your Favourites — it also unlocks learning tools.</p>

      {accErr && <p className="ws-error">{accErr}</p>}

      <div className="ws-form-grid">
        <YesNo value={visited} onChange={setVisited} label={`Have you ever visited ${country.name}?`} />
        <YesNo value={hopeToVisit} onChange={setHopeToVisit} label={`Would you like to visit ${country.name} in the future?`} />

        {visited === "yes" && (
          <div className="ws-field">
            <label className="ws-label" htmlFor="ws-year">Which year did you go?</label>
            <select id="ws-year" value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">Not sure</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        )}
        {hopeToVisit === "yes" && (
          <>
            <div className="ws-field">
              <p className="ws-label">When are you planning to go?</p>
              <div className="ws-chips">{PLANS.map((p) => <button type="button" key={p.id} className={`ws-chip ${plan === p.id ? "on" : ""}`} onClick={() => setPlan(p.id)}>{p.label}</button>)}</div>
            </div>
            <div className="ws-field">
              <p className="ws-label">Budget style</p>
              <div className="ws-chips">{BUDGETS.map((b) => <button type="button" key={b.id} className={`ws-chip ${budget === b.id ? "on" : ""}`} onClick={() => setBudget(b.id)}>{b.label}</button>)}</div>
            </div>
          </>
        )}
      </div>

      <div className="ws-field">
        <p className="ws-label">How would you rate {country.name}?</p>
        <StarRating key={resetKey} onSetRating={setRating} maxRating={10} size={22} defaultRating={0} />
        {rating > 0 && <p className="ws-dim ws-small">You rated {country.name} {rating}/10 ⭐</p>}
      </div>

      <div className="ws-field">
        <p className="ws-label">My vibe scores (1–5)</p>
        <div className="ws-vibes">
          {VIBES.map(([k, label]) => (
            <label key={k}>
              <span>{label} <b>{vibes[k]}</b></span>
              <input type="range" min="1" max="5" value={vibes[k]} onChange={(e) => setVibes((v) => ({ ...v, [k]: Number(e.target.value) }))} />
            </label>
          ))}
        </div>
      </div>

      <div className="ws-field">
        <p className="ws-label">Tags</p>
        <div className="ws-chips">{TAGS.map((t) => <button type="button" key={t} className={`ws-chip ${tags.includes(t) ? "on" : ""}`} onClick={() => toggleTag(t)}>{t}</button>)}</div>
      </div>

      <div className="ws-field">
        <p className="ws-label">Bucket list — things I want to do there ({bucket.length}/5)</p>
        <div className="ws-conv-row">
          <input type="text" value={bucketText} maxLength={60} placeholder="e.g. Watch the sunrise at …"
            onChange={(e) => setBucketText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addBucket(); } }} />
          <button type="button" className="ws-btn" onClick={addBucket} disabled={bucket.length >= 5}>Add</button>
        </div>
        {bucket.length > 0 && (
          <div className="ws-chips">{bucket.map((b) => <button type="button" key={b} className="ws-chip on" onClick={() => setBucket((l) => l.filter((x) => x !== b))}>{b} ✕</button>)}</div>
        )}
      </div>

      <div className="ws-field">
        <label className="ws-label" htmlFor="ws-note">Notes <span className="ws-dim">({note.length}/{MAX_NOTE})</span></label>
        <textarea id="ws-note" value={note} maxLength={MAX_NOTE} placeholder="What do you want to remember about this country?" onChange={(e) => setNote(e.target.value)} />
      </div>

      {err && <p className="ws-error">{err}</p>}

      <div className="ws-actions">
        <button type="submit" className="ws-btn ws-btn-primary">Save to Favourites</button>
        <button type="button" className="ws-btn" onClick={reset}>Reset</button>
      </div>
    </form>
  );
}

export default Form;




//------------------------------------------------------------------
// import "./styles.css";
// import Button from "../UI/Button";
// import StarRating from "../UI/StarRating";
// import { useState } from "react";
// import { useLocation } from "../../hooks/LocationContext";
// import LoadingPageSpinner from "../UI/LoadingPageSpinner";
// import { useDispatch, useSelector } from "react-redux";
// import { addFavouriteCountry } from "../../features/QuizSlice";
// import Error from "../UI/Error";


// function Form() {
//   const dispatch = useDispatch()
//   const [rating, setRating] = useState(0);
//   const {country, images, countryDescription} = useLocation();
//   const [visited, setVisited] = useState(`choose`);
//   const [hopeToVisit, setHopeToVisit] = useState(`choose`);
//   const [note, setNote] = useState("");
//   const [defaultRating, setDefaultRating] = useState(-2)
//   const userFavCounries = useSelector(s => s.user.favouriteCountries)
//   const [accErr, setAccErr] = useState(``)
//   const [err, setErr] = useState(``);

//   //const prevCountries = favouriteCountries.filter((data)=> data?.name === country?.name?.common)  
//   const prevCountries = userFavCounries.filter((data)=> data?.name === country?.name?.common)  
//   if(!country || !countryDescription) return;



//   function handlerSubmit(e) {
//     e.preventDefault();
//     if(!localStorage.getItem(`WorldWise_currentUser`)) {
//       setAccErr(`You have not Quiz Account! please go to QUIZ and create an account.`)
//       return;
//     }
//     setAccErr(``)
//     const languages = Object.values(country.languages);
//     const currency = Object.values(country.currencies)[0]?.name;
//     const id = crypto.randomUUID().slice(0,9);


//     if(hopeToVisit === `choose` || visited === `choose` || note.length === 0) {
//       setErr(`Please answer all the questions before saving!`)
//       return;
//     };

//     const currCountry = {
//       id,
//       name: country.name.common,
//       capital: country.capital[0],
//       continent: country.continents[0],
//       borders: country.borders,
//       currency,
//       languages,
//       flag: country.flags.png,
//       population: country.population,
//       visited,
//       hopeToVisit,
//       note,
//       rating,
//       images,
//       countryDescription,
//     }
//     //setFavouriteCountries((data)=> [...data, currCountry]);
//     setRating(0);
//     setVisited(`choose`);
//     setHopeToVisit(`choose`);
//     setNote("");
//     setDefaultRating(-1);
//     dispatch(addFavouriteCountry({...currCountry, status:`notLearned`, accuracy: 0, score: 0}))
//   }

  
  


//   return (
//     prevCountries.length > 0 ?
//         <LoadingPageSpinner spin={false} msg={`You’ve already saved ${country.name.common} ✨`} type={`small`} />

//     :

//     <form className="form save-form" onSubmit={handlerSubmit}>
//       <h4>Save This Country 🗺️</h4>
//       <p className="subtitle">
//         Rate it and choose how this country fits your journey
//       </p>

//       {accErr.length > 0 &&
//       <Error type={`small`} msg={accErr} />}

//       <div className="form-que">
//         <div className="select">
//           <label htmlFor="visited">Have you ever visited {country?.name?.common}?</label>
//           <select className="bg-black border" name="visited" value={visited} onChange={(e)=> setVisited(e.target.value)}>
//             <option value={`choose`} hidden>choose</option>
//             <option value="yes">Yes</option>
//             <option value="no">No</option>
//           </select>
//         </div>

//         <div className="select">
//           <label htmlFor="Want to visit">
//             Would you like to visit {country?.name?.common} in the future?
//           </label>
//           <select className="bg-black border" name="Want to visit" value={hopeToVisit} onChange={(e)=> setHopeToVisit(e.target.value)}>
//             <option value={`choose`} hidden>choose</option>
//             <option value="yes">Yes</option>
//             <option value="no">No</option>
//           </select>
//         </div>

//         <div className="rate">
//           <p>How would you rate {country?.name?.common}?</p>
//           <div className="rating">
//             <StarRating onSetRating={setRating} maxRating={10} size={22} defaultRating={defaultRating} />
//           </div>
//           {rating > 0 && <p>You Rated {country?.name?.common} {rating}/10 ⭐</p>}
//         </div>
      

//         <div className="description">
//           <textarea value={note} placeholder="What do you want to remember about this country?" onChange={(e)=> setNote(e.target.value)}></textarea>
//         </div>
        
//         {err.length > 0 && <p className="text-red-500 bg-gray-800 p-2 border-red-500 border mb-8 mt-[-14px] ml-2">{err}</p>}
//       </div>
        
//       <div className="btns">   
//         <Button newStyle="py-1 px-5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors border border-[grey] text-grey-100">Save</Button>
//       </div>
//     </form>
//   );
// }

// export default Form;
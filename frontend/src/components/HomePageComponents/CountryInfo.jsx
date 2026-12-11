
import { useEffect, useState } from "react";
import { Calendar, Car, Check, Clock, Coins, ExternalLink, Flag, Globe, Info, Languages, Layers, MapPin, Phone, Ruler, Share2, Users } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import { useExplorer } from "../../hooks/ExplorerContext";
import { fmtArea, fmtFull } from "../../utils/helpers";
import { WORLD_POPULATION } from "../../utils/geoData";
import { formatPopulation } from "./formatPop";
import "./styles.css";

function useClock(tz) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  if (!tz) return "";
  try {
    return new Intl.DateTimeFormat("en", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit" }).format(now);
  } catch { return ""; }
}

function shorten(text, max = 420) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return (end > 200 ? cut.slice(0, end + 1) : cut.trimEnd() + "…");
}

function CountryInfo() {
  const { country: c, countryDescription, wiki, weatherData } = useLocation();
  const { compare, toggleCompare } = useExplorer();
  const [more, setMore] = useState(false);
  const [copied, setCopied] = useState("");
  const clock = useClock(weatherData?.timezone);

  useEffect(() => { setMore(false); }, [c?.name]);
  if (!c) return null;

  const inCompare = compare.some((x) => x.id === (c.cca3 || c.name));
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?c=${encodeURIComponent(c.name)}`;
    try {
      if (navigator.share) await navigator.share({ title: `${c.name} · WorldSense`, url });
      else { await navigator.clipboard.writeText(url); setCopied("link"); setTimeout(() => setCopied(""), 1800); }
    } catch { /* user cancelled */ }
  };
  const copyCoords = async () => {
    if (!c.latlng) return;
    try { await navigator.clipboard.writeText(c.latlng.join(", ")); setCopied("coords"); setTimeout(() => setCopied(""), 1800); } catch { /* noop */ }
  };

  const share_pct = c.population ? (c.population / WORLD_POPULATION) * 100 : null;
  const facts = [
    [<MapPin size={16} />, c.capital.length > 1 ? "Capitals" : "Capital", c.capital.join(", ")],
    [<Users size={16} />, "Population", c.population ? `${formatPopulation(c.population)} (${fmtFull(c.population)})` : ""],
    [<Ruler size={16} />, "Area", fmtArea(c.area)],
    [<Layers size={16} />, "Density", c.density ? `${fmtFull(c.density)} / km²` : ""],
    [<Languages size={16} />, "Languages", c.languages.join(", ")],
    [<Coins size={16} />, "Currency", c.currencies.map((x) => `${x.name}${x.symbol ? ` (${x.symbol})` : ""}`).join(", ")],
    [<Phone size={16} />, "Calling code", c.callingCode],
    [<Globe size={16} />, "Internet domain", c.tld],
    [<Car size={16} />, "Drives on the", c.driveSide],
    [<Clock size={16} />, "Time zones", c.timezones.length ? (c.timezones.length > 2 ? `${c.timezones.length} zones (${c.timezones[0]}…)` : c.timezones.join(", ")) : ""],
    [<Calendar size={16} />, "Week starts", c.startOfWeek ? c.startOfWeek[0].toUpperCase() + c.startOfWeek.slice(1) : ""],
    [<Flag size={16} />, "Demonym", c.demonym],
  ].filter((f) => f[2]);

  const chips = [
    c.unMember === true && "🇺🇳 UN member",
    c.independent === true && "✅ Independent",
    c.independent === false && "🧭 Territory",
    c.landlocked === true && "🏔️ Landlocked",
    c.landlocked === false && "🌊 Has coastline",
    c.subregion && `📍 ${c.subregion}`,
  ].filter(Boolean);

  return (
    <article className="ws-card ws-info">
      <div className="ws-info-head">
        {c.flagPng || c.flagSvg ? <img className="ws-flag-lg" src={c.flagSvg || c.flagPng} alt={`Flag of ${c.name}`} /> : <span className="ws-emoji-big">{c.flagEmoji}</span>}
        <div className="ws-info-title">
          <p className="ws-eyebrow">{c.continent || c.region || "Country"} {c.flagEmoji}</p>
          <h2 className="ws-h1">{c.name}</h2>
          {c.official !== c.name && <p className="ws-dim">{c.official}</p>}
          {clock && <p className="ws-clock"><Clock size={14} /> Local time: <b>{clock}</b></p>}
        </div>
        {c.coatOfArms && <img className="ws-coa" src={c.coatOfArms} alt={`Coat of arms of ${c.name}`} loading="lazy" />}
      </div>

      <div className="ws-chips">{chips.map((x) => <span key={x} className="ws-chip ws-chip-static">{x}</span>)}</div>

      <div className="ws-actions">
        <button className="ws-btn" onClick={share}>{copied === "link" ? <><Check size={14} /> Link copied</> : <><Share2 size={14} /> Share</>}</button>
        <button className={`ws-btn ${inCompare ? "ws-btn-on" : ""}`} onClick={() => toggleCompare(c)}>{inCompare ? "✓ In compare" : "⚖️ Compare"}</button>
        <button className="ws-btn" onClick={() => document.getElementById("ws-save")?.scrollIntoView({ behavior: "smooth" })}>❤️ Save</button>
        {c.latlng && <button className="ws-btn" onClick={copyCoords}>{copied === "coords" ? "Copied ✓" : `📍 ${c.latlng[0].toFixed(2)}°, ${c.latlng[1].toFixed(2)}°`}</button>}
        {wiki?.url && <a className="ws-btn" href={wiki.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Wikipedia</a>}
        {c.mapsUrl && <a className="ws-btn" href={c.mapsUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Google Maps</a>}
      </div>

      <div className="ws-about">
        {wiki?.thumbnail && <img className="ws-about-img" src={wiki.thumbnail} alt={c.name} loading="lazy" />}
        <div>
          <p className="ws-label"><Info size={13} /> About {c.name}</p>
          {countryDescription ? (
            <>
              <p className="ws-text">{more ? countryDescription : shorten(countryDescription)}</p>
              {countryDescription.length > 420 && <button className="ws-link" onClick={() => setMore((m) => !m)}>{more ? "Show less" : "Read more"}</button>}
            </>
          ) : (
            <p className="ws-dim">Loading description…</p>
          )}
        </div>
      </div>

      {share_pct !== null && (
        <div className="ws-share">
          <p className="ws-label">Share of world population: <b>{share_pct < 0.01 ? "<0.01" : share_pct.toFixed(2)}%</b></p>
          <div className="ws-bar"><i style={{ width: `${Math.min(100, Math.max(share_pct, 0.6))}%` }} /></div>
        </div>
      )}

      <div className="ws-facts">
        {facts.map(([icon, label, value]) => (
          <div key={label} className="ws-fact">
            <span className="ws-fact-ico">{icon}</span>
            <div><p className="ws-fact-l">{label}</p><p className="ws-fact-v">{value}</p></div>
          </div>
        ))}
      </div>
    </article>
  );
}

export default CountryInfo;






//------------------------------------------------------
// import "./styles.css";
// import { useLocation } from "../../hooks/LocationContext";
// import LoadingPageSpinner from "../UI/LoadingPageSpinner";
// import Error from "../UI/Error";
// import formatPopulation from "../../utils/formatPopulation";
// import { MapPin } from "lucide-react";


// function CountryInfo() {
//   const { country, countryDescription, isLoading, error } = useLocation();
//   console.log(country, error, isLoading);
//   return (
//     <div className="country-info">
//       <h4>Country Information 📜</h4>
//       {error ? <Error msg={error} type="full" /> :

//         (isLoading ? (
//           <LoadingPageSpinner type="small" msg={`Loading country information...`} />
//         ) : (
//           <Country
//             data={country}
//             description={countryDescription}
//           />
//         ))}
//     </div>
//   );
// }

// export default CountryInfo;

// function Country({ data, description }) {
//   const currencies = data?.currencies && Object.values(data?.currencies)[0] || null;
//   const languagesString = data?.languages && Object.values(data?.languages).join(", ") || null;

//   return (
//     <>
//       <div className="info">
//         <div className="info-top">
//             <img className="img" src={data?.flags?.png || `#`} alt={data?.flags?.alt || data?.name?.common || `#`} />
//             <div>
//               <p className="t-name">{data?.name?.common}</p>
//               <p className="t-map"><MapPin /> {data?.continents[0] || ``}</p>
//             </div>
//         </div>

//         <div className="info-middle">
//           <p className="desc">
//             {description}
//           </p>
//         </div>

//         <div className="info-bottom">
//             {data?.capital && 
//               <p>
//                  <span className="b-title">Capital</span> <span>{data?.capital}</span>
//               </p>
//             }

//             <p>
//                <span className="b-title">Population</span> <span>{formatPopulation(data?.population)}</span>
//             </p>

//             {
//               languagesString && 
//                 <p>
//                   <span className="b-title">Languages</span> <span>{languagesString}</span>
//                 </p>
//             }
//             {currencies &&
//                 <p>
            
//                   <span className="b-title">Currency</span> <span>{currencies.symbol} -- {currencies.name}</span>
//                 </p>
//             }

//         </div>        
//       </div>
//     </>
//   );
// }
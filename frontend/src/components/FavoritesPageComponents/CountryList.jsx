import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import "./styles.css";

export const rateLabel = (r) => (r < 2 ? "Low" : r < 4 ? "Below Avg" : r < 6 ? "Okay" : r < 8 ? "Good" : "Excellent");

function CountryList({ country, handleDelete, onOpen, view = "grid" }) {
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!confirm) return;
    const t = setTimeout(() => setConfirm(false), 3000);
    return () => clearTimeout(t);
  }, [confirm]);

  const rating = country.rating || 0;
  const tags = (country.tags || []).slice(0, 3);

  return (
    <article className={`fv-card ${view}`} tabIndex={0} role="button" aria-label={`Open ${country.name}`}
      onClick={() => onOpen(country.name)}
      onKeyDown={(e) => { if (e.key === "Enter") onOpen(country.name); }}>
      <img className="fv-flag" src={country.flag} alt="" loading="lazy" />
      <div className="fv-card-body">
        <p className="fv-name">{country.name}</p>
        <p className="fv-meta">{[country.capital, country.continent].filter(Boolean).join(" · ")}</p>
        <div className="fv-badges">
          {country.visited === "yes" && <span className="fv-pill ok">✅ Visited</span>}
          {country.hopeToVisit === "yes" && <span className="fv-pill go">✈️ Want to go</span>}
          {tags.map((t) => <span key={t} className="fv-pill">{t}</span>)}
        </div>
      </div>
      <div className="fv-rate">
        <p className="fv-rated">⭐ {rating}/10</p>
        <p className="fv-rate-l">{rateLabel(rating)}</p>
      </div>
      <button
        className={`fv-del ${confirm ? "on" : ""}`}
        aria-label={confirm ? `Confirm remove ${country.name}` : `Remove ${country.name}`}
        onClick={(e) => { e.stopPropagation(); if (confirm) handleDelete(country.id); else setConfirm(true); }}
      >
        <Trash2 size={15} /> {confirm && <span>Sure?</span>}
      </button>
    </article>
  );
}

export default CountryList;









//--------------------------------------------------------------
// import { useNavigate } from "react-router-dom";
// import "./styles.css";
// import { XIcon } from "lucide-react";

// function CountryList({country, handleDelete}) {
//   const navigate = useNavigate();

//   const rateDescription =
//   country.rating < 2 ? "Low" :
//   country.rating < 4 ? "Below Avg" :
//   country.rating < 6 ? "Okay" :
//   country.rating < 8 ? "Good" :
//   "Excellent";


//   function handleInfo(e) {
//     const target = e.target.className;
//     if(target === `remove-btn` || target.baseVal === `lucide lucide-x`) {
//         handleDelete(country.id)  
//     }
//     else {
//       navigate(`?country=${country.name }`)
//     }
//   }

  


//   return(
//     <div className="country-list" onClick={(e)=> handleInfo(e)}>
//       <img src={country.flag} alt={country.name} />
//       <p className="name">{country.name}</p>
//       <p className="rated">⭐ {country.rating}/10</p>
//       <p className="rate-description">{rateDescription}</p>
//       <p className="remove-btn" onClick={(e)=> handleInfo(e)}><XIcon /></p>
//     </div>
//   )
// }

// export default CountryList;
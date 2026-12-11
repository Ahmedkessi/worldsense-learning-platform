import { Loader2, MapPin } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import { formatPopulation } from "./formatPop";
import "./styles.css";

const SearchedBox = ({ countries = [], isLoading, isSearching, setVal, setIsSearching }) => {
  const { selectCountry } = useLocation();
  const q = isSearching.trim();

  function pick(c) {
    setVal("");
    setIsSearching("");
    selectCountry(c);
  }

  return (
    <ul className="ws-suggest" role="listbox">
      {q.length < 2 ? (
        <li className="ws-suggest-empty">Keep typing — at least 2 letters…</li>
      ) : isLoading && countries.length === 0 ? (
        <li className="ws-suggest-empty"><Loader2 className="ws-spin" size={16} /> Searching…</li>
      ) : countries.length === 0 ? (
        <li className="ws-suggest-empty">No matches for “{q}”. Try another spelling.</li>
      ) : (
        countries.slice(0, 8).map((c) => (
          <li key={c.id} role="option" onClick={() => pick(c)}>
            {c.flagPng ? <img src={c.flagPng} alt="" /> : <span className="ws-suggest-emoji">{c.flagEmoji || "🏳️"}</span>}
            <div className="ws-suggest-txt">
              <p className="ws-suggest-name">{c.name}</p>
              <p className="ws-suggest-meta"><MapPin size={12} /> {c.continent || c.region || "—"}{c.capital[0] ? ` · ${c.capital[0]}` : ""}</p>
            </div>
            {c.population ? <span className="ws-suggest-pop">{formatPopulation(c.population)}</span> : null}
          </li>
        ))
      )}
    </ul>
  );
};

export default SearchedBox;




// import { Loader, MapPin } from "lucide-react";
// import { useLocation } from "../../hooks/LocationContext";
// import "./styles.css";

// const SearchedBox = ({setIsSearching, isLoading, countries, setVal}) => {
//     const {setCountryName, setIsLoading, setLocationMode} = useLocation();
//     console.log('🚀 ~ isLoading------------:', isLoading);
//     console.log('🚀 ~ countries:', countries);

//     if(!countries) return;

//   return (
//     <div className="searched-box">
//         {isLoading ?
//             <div className="loading-box">
//                 <Loader className="load" />
//             </div>
//         :
//             countries.map((country,i)=> <ResultList setLocationMode={setLocationMode} setIsLoading={setIsLoading} setIsSearching={setIsSearching} setVal={setVal} country={country} setCountryName={setCountryName} key={i} />)
//         }
//     </div>
//   );
// };

// export default SearchedBox;


// function ResultList({setCountryName, country, setVal,setIsSearching, setLocationMode, setIsLoading}) {
//     function handleClick() {
//         setIsLoading(()=> true)
//         setLocationMode(()=> `search`);
//         setVal(``)
//         setCountryName(country?.name?.common)
//         setIsSearching(``)
//     }


//     return(
//         <>
//             <li onClick={handleClick}>
//                 <img src={country?.flags?.png || `#`} alt={country?.name?.common} />
//                 <div className="c-back">
//                     <p className="t-name">{country?.name?.common}</p>
//                     <p className="t-map"><MapPin /> {country?.continents[0] || ``}</p>
//                 </div>
//             </li>
//         </>
//     )
// }
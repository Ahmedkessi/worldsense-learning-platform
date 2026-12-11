import { useEffect, useRef } from "react";
import { Loader2, MapPin, Search, Shuffle, X } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import "./styles.css";

function SearchCountry({ val, setVal, setIsSearching }) {
  const { setSearchTerm, setCountryName, searchCountries, selectCountry, detectLocation, pickRandom, isDetecting, suggesting } = useLocation();
  const inputRef = useRef(null);

  // press "/" anywhere to focus the search box
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleInput(value) {
    setVal(value);
    setSearchTerm(value);
    setIsSearching(value);
  }
  function reset() {
    setVal("");
    setSearchTerm("");
    setIsSearching("");
  }
  function handleSubmit(e) {
    e.preventDefault();
    const q = val.trim();
    if (!q) return;
    const exact = searchCountries.find((c) => c.name.toLowerCase() === q.toLowerCase());
    if (exact || searchCountries[0]) selectCountry(exact || searchCountries[0]);
    else setCountryName(q);
    reset();
  }

  return (
    <form className="ws-search" onSubmit={handleSubmit} role="search">
      <Search className="ws-search-ico" size={18} />
      <input
        ref={inputRef}
        type="text"
        value={val}
        disabled={isDetecting}
        placeholder={isDetecting ? "Detecting your location…" : "Search a country…  (press / to focus)"}
        onChange={(e) => handleInput(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && reset()}
        autoComplete="off"
        aria-label="Search country"
      />
      {(suggesting || isDetecting) && <Loader2 className="ws-spin ws-search-load" size={16} />}
      {val && (
        <button type="button" className="ws-icon-btn" onClick={reset} aria-label="Clear search"><X size={16} /></button>
      )}
      <button type="button" className="ws-icon-btn ws-geo" onClick={detectLocation} disabled={isDetecting} title="Detect my location" aria-label="Detect my location">
        <MapPin size={18} />
      </button>
      <button type="button" className="ws-icon-btn" onClick={pickRandom} title="Surprise me" aria-label="Random country">
        <Shuffle size={18} />
      </button>
    </form>
  );
}

export default SearchCountry;





// import { useLocation } from "../../hooks/LocationContext";
// import "./styles.css";
// import { MapPin, SearchIcon } from "lucide-react";

// function SearchCountry({setIsSearching, val, setVal}) {
//   const { setCountryName, setLocationMode, setIsByTap, isDetecting, error } = useLocation();
//   function handleInput(value) {
//     if(value.trim().length > 0) {
//       setLocationMode(()=> `search`);
//     }
//     else {setLocationMode(()=> `geo`)}
//     setVal(()=> value)
//     setCountryName(()=> value);
//     setIsSearching(()=> value)
//   }

//   function handleClick() {
//     setLocationMode(()=> `geo`);
//     setVal(``)
//     setIsSearching(``)
//   }

//   return (
//     <form onSubmit={(e)=> {
//       e.preventDefault()
//       setCountryName(val)
//       setVal(``)
//       setIsSearching(``)
//     }}>
//       <div className="search">
//       <SearchIcon className="search-icon" />
//       <input
//         type="text"
//         value={val}
//         placeholder={isDetecting ? `Detecting your location...`: "Search Country"}
//         disabled={isDetecting}
//         onChange={(e) => {
//           setIsByTap(()=> false)
//           handleInput(e.target.value)
//         }}
//       />
//       <MapPin className="map-pin" xlinkTitle="Detect Location" onClick={handleClick} />
//     </div>
//     </form>
//   );
// }

// export default SearchCountry;

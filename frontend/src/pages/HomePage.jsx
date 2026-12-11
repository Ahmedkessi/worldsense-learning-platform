// src/pages/HomePage.jsx
import "./styles.css";
import "../components/HomePageComponents/styles.css";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import SearchCountry from "../components/HomePageComponents/SearchCountry";
import SearchedBox from "../components/HomePageComponents/SearchedBox";
import WorldMap from "../components/HomePageComponents/Map";
import SectionNav from "../components/HomePageComponents/SectionNav";
import WelcomePanel from "../components/HomePageComponents/WelcomePanel";
import CountryInfo from "../components/HomePageComponents/CountryInfo";
import Neighbors from "../components/HomePageComponents/Neighbors";
import CountryWeather from "../components/HomePageComponents/CountryWeather";
import CountryImages from "../components/HomePageComponents/CountryImages";
import CountryVideo from "../components/HomePageComponents/CountryVideo";
import CurrencyConverter from "../components/HomePageComponents/CurrencyConverter";
import MiniChallenge from "../components/HomePageComponents/MiniChallenge";
import Form from "../components/HomePageComponents/Form";
import CompareDrawer from "../components/HomePageComponents/CompareDrawer";
import AppNavigation from "../components/UI/AppNavigation";
import LoadingPageSpinner from "../components/UI/LoadingPageSpinner";
import { useLocation } from "../hooks/LocationContext";

function HomePage() {
  const { error, clearError, isLoading, country, searchCountries, suggesting, setCountryName } = useLocation();
  const [isSearching, setIsSearching] = useState("");
  const [val, setVal] = useState("");

  // deep link: /?c=Japan
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    if (c) setCountryName(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.title = country ? `${country.name} · WorldSense` : "WorldSense — Explore the world";
  }, [country]);

  return (
    <>
      <AppNavigation />
      <div className="page ws-root">
        <header className="ws-hero">
          {/* <p className="ws-eyebrow">🌍 WorldSense</p> */}
          <h1 className="ws-title">Explore any country on Earth</h1>
          <p className="ws-sub">Search by name, tap the map, or detect your location — then dive into facts, weather, photos, videos and games.</p>
          <div className="ws-search-wrap">
            <SearchCountry val={val} setVal={setVal} setIsSearching={setIsSearching} />
            {isSearching.length > 0 && (
              <SearchedBox
                countries={searchCountries}
                isLoading={suggesting}
                isSearching={isSearching}
                setVal={setVal}
                setIsSearching={setIsSearching}
              />
            )}
          </div>
        </header>

        <section className="ws-map-card" aria-label="World map">
          <WorldMap />
        </section>

        {error && (
          <div className="ws-banner ws-banner-error" role="alert">
            <span>{error}</span>
            <button className="ws-icon-btn" onClick={clearError} aria-label="Dismiss"><X size={16} /></button>
          </div>
        )}

        {!country && isLoading && <LoadingPageSpinner msg="Loading country…" type="full" />}
        {!country && !isLoading && <WelcomePanel />}

        {country && (
          <div className={`ws-content ${isLoading ? "ws-busy" : ""}`}>
            <SectionNav />
            <section id="ws-overview" className="ws-section"><CountryInfo /><Neighbors /></section>
            <section id="ws-weather" className="ws-section"><CountryWeather /></section>
            <section id="ws-gallery" className="ws-section"><CountryImages /></section>
            <section id="ws-videos" className="ws-section"><CountryVideo /></section>
            <section id="ws-tools" className="ws-section ws-tools">
              <CurrencyConverter />
              <MiniChallenge />
            </section>
            <section id="ws-save" className="ws-section"><Form /></section>
          </div>
        )}
        <CompareDrawer />
      </div>
    </>
  );
}

export default HomePage;








// import "./styles.css";
// import SearchCountry from "../components/HomePageComponents/SearchCountry";
// import Map from "../components/HomePageComponents/Map";
// import CountryInfo from "../components/HomePageComponents/CountryInfo";
// import CountryWeather from "../components/HomePageComponents/CountryWeather";
// import CountryVideo from "../components/HomePageComponents/CountryVideo";
// import Form from "../components/HomePageComponents/Form";
// import { useLocation } from "../hooks/LocationContext";
// import CountryImages from "../components/HomePageComponents/CountryImages";
// import AppNavigation from "../components/UI/AppNavigation";
// import LoadingPageSpinner from "../components/UI/LoadingPageSpinner";
// import Error from "../components/UI/Error";
// import SearchedBox from "../components/HomePageComponents/SearchedBox";
// import { useState } from "react";



// function HomePage() {
//   const {error, isLoading, searchCountries, defaultFirst} = useLocation();
//   console.log('🚀 ~ isLoading:', isLoading);
//   const [isSearching, setIsSearching] = useState(``)
//   const [val, setVal] = useState(``);

//   console.log(Boolean(error), isLoading, defaultFirst)
//   console.log(error)


//   return (
//     <>
//     <AppNavigation />
//     <div className="page">
//      {/*<h3>Home</h3>*/}
//      <br />
//       <SearchCountry val={val} setVal={setVal} setIsSearching={setIsSearching} />
//       {isSearching.length > 0 && <SearchedBox setVal={setVal} setIsSearching={setIsSearching} countries={searchCountries} isLoading={isLoading} isSearching={isSearching} />}

//       <div className={`map-wrapper ${isLoading} ${error !== ""} `} >
//             <Map />
//         </div>



//       {isLoading && !error  ?
//         <LoadingPageSpinner msg={`Loading data...`} type={`full`} />
//     :
    
//       <>
        
        
//         {Boolean(error) && defaultFirst || Boolean(error) ?
//           <Error type={`full`} msg={error} />
//         :
//         <>
          
//           {
//             !error && !isLoading && !defaultFirst && 
//             <>
//               <CountryInfo />
//               <CountryWeather />
//               <CountryImages />
//               <CountryVideo />
//              </>
//           }
//         </>
//         }
//         {!error && <Form />}
//       </>
//     }
//     </div>
//     </>
//   );
// }

// export default HomePage;

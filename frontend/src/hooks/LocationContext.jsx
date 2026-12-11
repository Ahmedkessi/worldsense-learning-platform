// src/hooks/LocationContext.jsx — the single source of truth for the Home page.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ExplorerProvider, useExplorer } from "./ExplorerContext";
import { apiSearchCountries, rankCountries, fetchCountryByCode, enrichCountry, reverseGeocode, fetchWiki } from "../utils/countryApi";
import { fetchWeather, fetchAirQuality } from "../utils/weatherApi";
import { load, save } from "../utils/helpers";
import { FEATURED } from "../utils/geoData";

const locationContext = createContext();

function friendly(err, what = "") {
  if (err?.code === "NO_COUNTRY") return "No country found at that spot — you may have tapped the ocean 🌊. Tap on land or search by name.";
  if (err?.status === 404) return `We couldn't find “${what || "that country"}”. Check the spelling and try again.`;
  if (err?.status === 429) return "Too many requests right now. Please wait a moment and try again.";
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "🛜 You appear to be offline. Check your connection and try again.";
  return err?.message && err.message !== "Failed to fetch" ? err.message : "Something went wrong while loading data. Please try again.";
}

function LocationInner({ children }) {
  const { recordVisit } = useExplorer();

  // ---- selected country & derived data ----
  const [country, setCountry] = useState(null);
  const [wiki, setWiki] = useState(null);
  const [countryDescription, setCountryDescription] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [images, setImages] = useState([]);

  // ---- search / location ----
  const [searchTerm, setSearchTerm] = useState("");
  const [searchCountries, setSuggestions] = useState([]);
  const [suggesting, setSuggesting] = useState(false);
  const [isByTap, setIsByTap] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [locationMode, setLocationMode] = useState("def"); // def | geo | search | map
  const [located, setlocated] = useState([]);
  const [pending, setPending] = useState(null);
  const [selection, setSelection] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [logged, setLogged] = useState(false);

  // ---- quiz questions (kept for the Quiz pages) ----
  const [queCategory, setQueCategory] = useState(null);
  const [queDificulity, setQueDificulity] = useState(null);
  const [questions, setQuestions] = useState(() => load("questions", []));
  useEffect(() => { save("questions", questions); }, [questions]);

  // 1) debounced suggestions while typing (does NOT select a country)
  useEffect(() => {
    const q = searchTerm.trim();
    if (q.length < 2) { setSuggestions([]); setSuggesting(false); return; }
    const ctrl = new AbortController();
    setSuggesting(true);
    const t = setTimeout(async () => {
      try {
        const list = await apiSearchCountries(q, ctrl.signal);
        if (!ctrl.signal.aborted) setSuggestions(rankCountries(list, q));
      } catch (e) {
        if (e.name !== "AbortError" && !ctrl.signal.aborted) setSuggestions([]);
      } finally {
        if (!ctrl.signal.aborted) setSuggesting(false);
      }
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [searchTerm]);

  // 2) resolve a selection (name | code | coords | object) into a full country
  useEffect(() => {
    if (!selection) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    (async () => {
      setIsLoading(true);
      setError("");
      try {
        let c;
        let point = null;
        if (selection.type === "object") c = selection.value;
        else if (selection.type === "code") c = await fetchCountryByCode(selection.value, signal);
        else if (selection.type === "coords") {
          point = [selection.lat, selection.lng];
          const geo = await reverseGeocode(selection.lat, selection.lng, signal);
          c = await fetchCountryByCode(geo.code, signal);
        } else {
          const list = rankCountries(await apiSearchCountries(selection.value, signal), selection.value);
          c = list[0];
        }
        if (!c) { const e = new Error("not found"); e.status = 404; throw e; }
        c = await enrichCountry(c, signal);
        if (signal.aborted) return;
        setCountry(c);
        setlocated(point || c.latlng || [12, 42]);
        setPending(null);
        recordVisit(c);
      } catch (err) {
        if (err.name === "AbortError") return;
        setPending(null);
        setError(friendly(err, selection.value));
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, [selection, recordVisit]);

  const countryKey = country?.cca3 || country?.name || "";

  // 3) Wikipedia description
  useEffect(() => {
    if (!country) return;
    const ctrl = new AbortController();
    setWiki(null);
    setCountryDescription("");
    fetchWiki(country.name, ctrl.signal)
      .then((w) => { if (!ctrl.signal.aborted) { setWiki(w); setCountryDescription(w?.extract || ""); } })
      .catch(() => {});
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryKey]);

  // 4) weather + air quality for the selected POINT (clicked spot, or the country's centre)
  const wLat = located?.[0] ?? country?.latlng?.[0];
  const wLng = located?.[1] ?? country?.latlng?.[1];
  const wKey = typeof wLat === "number" && typeof wLng === "number" ? `${wLat.toFixed(2)},${wLng.toFixed(2)}` : "";
  useEffect(() => {
    if (!country || !wKey) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    setWeatherLoading(true);
    setWeatherError("");
    (async () => {
      try {
        const [w, aq] = await Promise.all([
          fetchWeather(wLat, wLng, signal),
          fetchAirQuality(wLat, wLng, signal).catch((e) => { if (e.name === "AbortError") throw e; return null; }),
        ]);
        if (signal.aborted) return;
        setWeatherData(w);
        setAirQuality(aq);
      } catch (e) {
        if (e.name !== "AbortError") setWeatherError("Weather is unavailable right now. Please try again shortly.");
      } finally {
        if (!signal.aborted) setWeatherLoading(false);
      }
    })();
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryKey, wKey]);

  // 5) quiz questions (OpenTDB)
  useEffect(() => {
    if (!queCategory || !queDificulity) return;
    const ctrl = new AbortController();
    fetch(`https://opentdb.com/api.php?amount=10&category=${queCategory}&difficulty=${queDificulity}&type=multiple`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => {
        if (d?.response_code === 0 && Array.isArray(d.results)) setQuestions(d.results);
        else console.warn("OpenTDB response_code:", d?.response_code);
      })
      .catch((e) => { if (e.name !== "AbortError") console.warn(e); });
    return () => ctrl.abort();
  }, [queCategory, queDificulity]);

  // ---- public actions ----
  const selectCountry = useCallback((c) => {
    setLocationMode("search"); setSearchTerm(""); setSuggestions([]);
    setSelection({ type: "object", value: c, nonce: Date.now() });
  }, []);
  const selectByCode = useCallback((code) => {
    setLocationMode("search"); setSearchTerm(""); setSuggestions([]);
    setSelection({ type: "code", value: code, nonce: Date.now() });
  }, []);
  const setCountryName = useCallback((name) => {
    if (!name || !name.trim()) return;
    setLocationMode("search");
    setSelection({ type: "name", value: name.trim(), nonce: Date.now() });
  }, []);
  const pickPoint = useCallback((lat, lng) => {
    setLocationMode("map");
    setPending([lat, lng]);
    setSelection({ type: "coords", lat, lng, nonce: Date.now() });
  }, []);
  const setMapLocation = useCallback((p) => { if (Array.isArray(p) && p.length === 2) pickPoint(p[0], p[1]); }, [pickPoint]);
  const detectLocation = useCallback(() => {
    setError("");
    if (!navigator.geolocation) { setError("Geolocation is not supported by this browser. Search for a country instead."); return; }
    setLocationMode("geo");
    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsDetecting(false);
        setPending([pos.coords.latitude, pos.coords.longitude]);
        setSelection({ type: "coords", lat: pos.coords.latitude, lng: pos.coords.longitude, nonce: Date.now() });
      },
      () => {
        setIsDetecting(false);
        setError("We couldn't find your location. Check your browser permissions or search for a country manually. 🔍");
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }, []);
  const pickRandom = useCallback(() => {
    const f = FEATURED[Math.floor(Math.random() * FEATURED.length)];
    selectByCode(f.c);
  }, [selectByCode]);
  const clearError = useCallback(() => setError(""), []);

  const value = {
    // data
    country, setCountry, countryName: country?.name || "", countryDescription, wiki,
    weatherData, airQuality, weatherLoading, weatherError, images, setImages,
    // search
    searchTerm, setSearchTerm, searchCountries, suggesting, isByTap, setIsByTap,
    // map / location
    located, setlocated, pending, setMapLocation, pickPoint, locationMode, setLocationMode, isDetecting, detectLocation,
    // state
    isLoading, setIsLoading, error, clearError, defaultFirst: !country,
    // actions
    selectCountry, selectByCode, setCountryName, pickRandom,
    // legacy
    logged, setLogged, setQueCategory, setQueDificulity, questions, setQuestions,
  };

  return <locationContext.Provider value={value}>{children}</locationContext.Provider>;
}

function LocationProvider({ children }) {
  return (
    <ExplorerProvider>
      <LocationInner>{children}</LocationInner>
    </ExplorerProvider>
  );
}

export default LocationProvider;

export function useLocation() {
  const context = useContext(locationContext);
  if (context === undefined) throw new Error("This context was used outside LocationProvider");
  return context;
}



















//--------------------------------------------------------------------------
// import { createContext, useContext, useEffect, useState } from "react";

// const locationContext = createContext();

// function LocationProvider({ children }) {
//   const [country, setCountry] = useState([]);
//   const [countryDescription, setCountryDescription] = useState();
//   const [weatherData, setWeatherData] = useState();
//   const [images, setImages] = useState([])

//   const [searchCountries, setSearchCountries] = useState([])
//   const [isByTap, setIsByTap] = useState(false)
//   const [isDetecting, setIsDetecting] = useState();
//   const [defaultFirst, setDefaultFirst] = useState(false)

//   const [location, setLocation] = useState([]);
//   const [located, setlocated] = useState([]);
//   const [mapLocation, setMapLocation] = useState([])

//   const [countryName, setCountryName] = useState(``);
//   const [locationMode, setLocationMode] = useState(`def`)


//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(``);
//   const [weatherError, setWeatherError] = useState(``);

//   const [logged, setLogged] = useState(false)


//   const [queCategory, setQueCategory] = useState(`q`)
//   const [queDificulity, setQueDificulity] = useState()
//   const [questions, setQuestions] = useState(() => {
//     const stored = localStorage.getItem("questions");
//     if (stored === `undefined`) return [];
//     return stored ? JSON.parse(stored) : [];
//   });



//   useEffect(() => {
//     localStorage.setItem("questions", JSON.stringify(questions));
//   }, [questions])




//   /*useEffect(function(){
//     setTimeout(() => {
//       if(isLoading) {
//         setError(`🛜 Plese check your connection network!`)
//         throw new Error(`Plese check your connection network!`)
//       }
//     }, 1000 * 70);
//   }, [isLoading])*/



//   // Getting User Loaction and lat, lng
//   useEffect(
//     function () {

//       if (locationMode !== `geo`) return;
//       setError(``)
//       setIsLoading(true)

//       locationMode === `geo` && Boolean(!error.length) && setIsDetecting(() => true);

//       if (navigator.geolocation) {
//         setDefaultFirst(() => false)
//         navigator.geolocation.getCurrentPosition((position) => {
//           setIsDetecting(false)

//           setLocation(() => [position.coords.latitude, position.coords.longitude]);
//         }, (error) => {
//           setError("We couldn't find your location. Please check your browser settings or search for your country mannually. 🔍");
//           setIsDetecting(false)
//           setIsLoading(false)
//         });
//       } else {
//         setError("Geolocation is not supported by this browser.");
//         setIsDetecting(false)
//       }
//     },
//     [locationMode]
//   );




//   useEffect(
//     function () {
//       setLocation(() => mapLocation)
//     },
//     [mapLocation]
//   )




//   // Fetching country by the name instead lat, lng
//   useEffect(
//     function () {
//       async function fetchCountry() {
//         try {
//           if (locationMode === 'def') {
//             setDefaultFirst(true)
//             console.log('set')
//             setIsLoading(false)
//             return
//           };

//           setDefaultFirst(false)

//           setIsLoading(true)
//           setError(``);
//           if (location.length !== 2 && !isLoading) throw new Error("Reverse geocoding failed");;
//           const res = await fetch(
//             `https://secure.geonames.org/countrySubdivisionJSON?lat=${location?.at(0)}&lng=${location?.at(1)}&username=ahmedkessi`
//           );
//           if (!res.ok) throw new Error("Reverse geocoding failed");

//           const data = await res.json();
//           if (Boolean(data?.status) && data?.status?.message !== `error parsing parameter`) {
//             setCountry(() => []);
//             throw new Error(`invalid lat/lng. Search country mannually`);
//           }
//           setCountryName(() => data?.countryName);
//           setError(``)




//         } catch (err) {
//           setIsLoading(() => false)
//           setError(err.message);
//           setCountryName(``)
//           setWeatherError(err.message);
//         }
//       }

//       fetchCountry();
//     },
//     [location]
//   );





//   // Fetching full data country with countryName
//   // useEffect(
//   //   function () {
//   //     async function fetchCountry() {
//   //       try {
//   //         setIsLoading(true);
//   //         if ((!countryName || countryName.length === 0)) return;

//   //         // const res = await fetch(
//   //         //   `/api/country?name=${encodeURIComponent(countryName)}`
//   //         //   // `https://api.restcountries.com/countries/v5/names.common/${countryName.toLowerCase()}`
//   //         //   // `https://restcountries.com/v3.1/name/${countryName.toLowerCase()}`
//   //         // );
//   //         const res = await fetch(
//   //           `https://api.restcountries.com/countries/v5/names.common/${countryName.toLowerCase()}`,
//   //           {
//   //             headers: {
//   //               Authorization: `Bearer ${import.meta.env.VITE_RESTCOUNTRIES_KEY}`,
//   //             },
//   //           }
//   //         );


//   //         if (!res.ok) {
//   //           let errorBody = "";
//   //           try {
//   //             errorBody = await res.text();
//   //           } catch {
//   //             errorBody = "";
//   //           }

//   //           console.error("REST Countries error:", res.status, errorBody);
//   //           if (res.status === 401 || res.status === 403) {
//   //             throw new Error(
//   //               "API request blocked (check your API key and allowed CORS origins)."
//   //             );
//   //           }
//   //           if (res.status === 404) {
//   //             throw new Error(`We couldn’t find ${countryName}. Please try again.`);
//   //           }
//   //           throw new Error(`Unable to load data for ${countryName} (${res.status}).`);
//   //         }

//   //         const data = await res.json();
//   //         console.log('🚀 ~ data:', data);
//   //         setDefaultFirst(() => false)
//   //         setSearchCountries(data)
//   //         console.log('🚀 ~ data?.[0]:', data?.[0]);
//   //         console.log(data)

//   //         // Find the country object whose name.common matches exactly (case-insensitive)
//   //         const matchedCountry = data?.data?.objects?.find(
//   //           (c) =>
//   //             c.name.common.trim().toLowerCase() ===
//   //             countryName.trim().toLowerCase()
//   //         );


//   //         if (matchedCountry) {
//   //           setError(``);
//   //           setWeatherError(``);
//   //           setCountry(matchedCountry);
//   //           setlocated(matchedCountry.latlng);
//   //           setIsLoading(false);

//   //         } else {
//   //           // No exact match found, fallback: pick the first one
//   //           setError(`No exact match found for "${countryName}".`);
//   //           setWeatherError(``);
//   //           setCountry(data[0]);
//   //           setlocated(data[0].latlng);
//   //           setIsLoading(false);
//   //         }
//   //       } catch (err) {
//   //         setError(err.message);
//   //         setWeatherError(err.message);
//   //         setIsLoading(false);
//   //         setIsDetecting(false)
//   //       }
//   //     }

//   //     fetchCountry();
//   //   },
//   //   [countryName]
//   // );
//   useEffect(
//     function () {
//       async function fetchCountry() {
//         const trimmedName = countryName?.trim();
//         if (!trimmedName) return;

//         try {
//           setIsLoading(true);

//           const res = await fetch(
//             `https://api.restcountries.com/countries/v5/names.common/${encodeURIComponent(
//               trimmedName.toLowerCase()
//             )}`,
//             {
//               headers: {
//                 Authorization: `Bearer ${import.meta.env.VITE_RESTCOUNTRIES_KEY}`,
//               },
//             }
//           );

//           if (!res.ok) {
//             let errorBody = "";
//             try {
//               errorBody = await res.text();
//             } catch {
//               errorBody = "";
//             }

//             console.error("REST Countries error:", res.status, errorBody);
//             if (res.status === 401 || res.status === 403) {
//               throw new Error(
//                 "API request blocked (check your API key and allowed CORS origins)."
//               );
//             }
//             if (res.status === 404) {
//               throw new Error(`We couldn’t find ${trimmedName}. Please try again.`);
//             }
//             throw new Error(
//               `Unable to load data for ${trimmedName} (${res.status}).`
//             );
//           }

//           const data = await res.json();
//           const objects = Array.isArray(data?.data?.objects)
//             ? data.data.objects
//             : [];

//           if (objects.length === 0) {
//             throw new Error(`We couldn’t find ${trimmedName}. Please try again.`);
//           }

//           setDefaultFirst(false);
//           // Store the objects array so .map() / .find() work in consumers
//           setSearchCountries(objects);
//           console.log('🚀 ~ objects:', objects);
//           console.log('🚀 ~ searchCountries:', searchCountries);

//           const matchedCountry = objects.find(
//             (c) =>
//               c?.names?.common?.trim().toLowerCase() === trimmedName.toLowerCase()
//           );

//           const selectedCountry = matchedCountry ?? objects[0];
//           const coords = selectedCountry?.coordinates;
//           const latLng =
//             typeof coords?.lat === "number" && typeof coords?.lng === "number"
//               ? [coords.lat, coords.lng]
//               : null;

//           setError(
//             matchedCountry ? "" : `No exact match found for "${trimmedName}".`
//           );
//           setWeatherError("");
//           setCountry(selectedCountry);
//           setlocated(latLng);
//           setIsLoading(false);
//         } catch (err) {
//           setError(err.message);
//           setWeatherError(err.message);
//           setIsLoading(false);
//           setIsDetecting(false);
//         }
//       }

//       fetchCountry();
//     },
//     [countryName]
//   );





//   //Getting the description of the Country.
//   useEffect(
//     function () {
//       setIsLoading(true);
//       async function fetchCountry() {
//         try {
//           if (countryName.length === 0) return;

//           const res = await fetch(
//             `https://en.wikipedia.org/api/rest_v1/page/summary/${country?.name?.common}`
//           );
//           if (!res.ok) throw new Error(`Something went wrong...`)

//           const data = await res.json();
//           setCountryDescription(data.extract);
//           setIsLoading(false);
//         } catch (err) {
//           setError(err.message);
//         }
//       }

//       fetchCountry();
//     },
//     [country?.name?.common]
//   );





//   //Getting the Weather of the Country.
//   useEffect(
//     function () {
//       setIsLoading(true);
//       async function fetchCountry() {
//         try {
//           if (country.length && isByTap) setError(``)
//           setWeatherError(``)
//           if (country.length === 0) return;
//           const url = `https://api.open-meteo.com/v1/forecast?latitude=${country?.latlng[0]}&longitude=${country?.latlng[1]}&timezone=auto&hourly=temperature_2m,relative_humidity_2m,windspeed_10m,windgusts_10m,weathercode,apparent_temperature`;
//           const res = await fetch(url);
//           if (res.ok === false) throw new Error(`Something went wrong...`)
//           const data = await res.json();
//           setWeatherData(data);
//           setIsLoading(false);
//         } catch (err) {
//           setWeatherError(err.message);

//         }
//       }

//       fetchCountry();
//     },
//     [country]
//   );






//   // Fetching Questions
//   useEffect(function () {
//     if (!queCategory || !queDificulity) return;

//     async function fetchQuestions() {
//       try {

//         const res = await fetch(`https://opentdb.com/api.php?amount=10&category=${queCategory}&difficulty=${queDificulity}&type=multiple`)
//         const data = await res.json();
//         setQuestions(() => data.results);
//       }

//       catch (err) {
//         console.log(err);
//       }
//     }

//     fetchQuestions()
//   }, [queDificulity, queCategory])





//   return (
//     <locationContext.Provider
//       value={{
//         defaultFirst,
//         located,
//         setlocated,
//         setMapLocation,
//         country,
//         setCountry,
//         isLoading,
//         setIsLoading,
//         error,
//         countryDescription,
//         weatherError,
//         setCountryName,
//         weatherData,
//         setLocationMode,
//         locationMode,
//         images,
//         setImages,
//         logged,
//         setLogged,
//         setQueCategory,
//         setQueDificulity,
//         questions,
//         setQuestions,
//         searchCountries,
//         setIsByTap,
//         isDetecting,
//       }}
//     >
//       {children}
//     </locationContext.Provider>
//   );
// }

// export default LocationProvider;

// export function useLocation() {
//   const context = useContext(locationContext);
//   if (context === undefined)
//     throw new Error(`This conext was used outside Provider`);
//   return context;
// }
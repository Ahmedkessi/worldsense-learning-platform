// src/pages/FavouritesPage.jsx
import "./styles.css";
import "../components/FavoritesPageComponents/styles.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as QuizSlice from "../features/QuizSlice";
import AppNavigation from "../components/UI/AppNavigation";
import LoadingPageSpinner from "../components/UI/LoadingPageSpinner";
import Header from "../components/FavoritesPageComponents/Header";
import StatsBar from "../components/FavoritesPageComponents/StatsBar";
import CountryList from "../components/FavoritesPageComponents/CountryList";
import CountryInfo from "../components/FavoritesPageComponents/CountryInfo";

function FavouritesPage() {
  const raw = useSelector((s) => s.user.favouriteCountries);
  const all = useMemo(() => (Array.isArray(raw) ? raw : []), [raw]);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("default");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const [continent, setContinent] = useState("All");
  const [undo, setUndo] = useState(null);
  const undoTimer = useRef(null);

  useEffect(() => () => clearTimeout(undoTimer.current), []);

  const continents = useMemo(() => [...new Set(all.map((c) => c.continent).filter(Boolean))].sort(), [all]);

  const show = useMemo(() => {
    let r = [...all];
    if (filter === "Visited") r = r.filter((c) => c.visited === "yes");
    if (filter === "Want to visit") r = r.filter((c) => c.hopeToVisit === "yes");
    if (continent !== "All") r = r.filter((c) => c.continent === continent);
    const q = search.trim().toLowerCase();
    if (q) r = r.filter((c) => [c.name, c.capital, c.continent, ...(c.tags || [])].some((x) => (x || "").toLowerCase().includes(q)));
    if (sort === "name") r.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "rate") r.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sort === "recent") r.sort((a, b) => (b.savedAt || "").localeCompare(a.savedAt || ""));
    if (sort === "population") r.sort((a, b) => (b.population || 0) - (a.population || 0));
    if (sort === "progress") r.sort((a, b) => (b.score || 0) - (a.score || 0));
    return r;
  }, [all, filter, sort, search, continent]);

  const countryUrl = params.get("country");
  const current = all.find((c) => c?.name?.toLowerCase() === countryUrl?.toLowerCase());

  const open = useCallback((name) => setParams({ country: name }), [setParams]);
  const close = useCallback(() => setParams({}), [setParams]);
  useEffect(() => { if (countryUrl && !current) setParams({}, { replace: true }); }, [countryUrl, current, setParams]);

  function handleDelete(id) {
    const c = all.find((x) => x.id === id);
    dispatch(QuizSlice.deleteFavCountry(id));
    if (!c) return;
    clearTimeout(undoTimer.current);
    setUndo(c);
    undoTimer.current = setTimeout(() => setUndo(null), 6000);
  }
  function handleUndo() {
    if (undo) dispatch(QuizSlice.addFavouriteCountry(undo));
    setUndo(null);
  }

  // Works with your current QuizSlice (delete + add). If you add `updateFavCountry` (see notes) it is used instead.
  function handleUpdate(country, patch) {
    if (typeof QuizSlice.updateFavCountry === "function") dispatch(QuizSlice.updateFavCountry({ id: country.id, patch }));
    else {
      dispatch(QuizSlice.deleteFavCountry(country.id));
      dispatch(QuizSlice.addFavouriteCountry({ ...country, ...patch }));
    }
  }

  function handleExport(type) {
    const slim = all.map(({ images, countryDescription, ...rest }) => rest);
    let blob, name;
    if (type === "json") {
      blob = new Blob([JSON.stringify(slim, null, 2)], { type: "application/json" });
      name = "worldsense-favourites.json";
    } else {
      const cols = ["name", "capital", "continent", "population", "visited", "hopeToVisit", "rating", "tags", "note"];
      const esc = (v) => `"${String(Array.isArray(v) ? v.join("; ") : v ?? "").replace(/"/g, '""')}"`;
      const csv = [cols.join(","), ...slim.map((c) => cols.map((k) => esc(c[k])).join(","))].join("\n");
      blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
      name = "worldsense-favourites.csv";
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <>
      <AppNavigation />
      <div className="page fv-root">
        {/* <h3>Favourites</h3> */}

        {all.length === 0 ? (
          <div className="fv-empty">
            <LoadingPageSpinner spin={false} type="full" msg="No countries saved yet. Start exploring 🌍" />
            <button className="fv-btn fv-btn-primary" onClick={() => navigate("/")}>Explore countries</button>
          </div>
        ) : (
          <>
            <StatsBar list={all} />
            <Header
              search={search} setSearch={setSearch} filter={filter} setFilter={setFilter}
              sort={sort} setSort={setSort} view={view} setView={setView}
              continent={continent} setContinent={setContinent} continents={continents}
              count={show.length} total={all.length} onExport={handleExport}
            />
            {show.length === 0 ? (
              <p className="fv-none">No countries match your filters. <button className="fv-link" onClick={() => { setFilter("All"); setSearch(""); setContinent("All"); }}>Clear filters</button></p>
            ) : (
              <div className={view === "grid" ? "fv-grid" : "fv-list"}>
                {show.map((c) => (
                  <CountryList key={c.id} country={c} view={view} handleDelete={handleDelete} onOpen={open} />
                ))}
              </div>
            )}
            {current && <CountryInfo country={current} onClose={close} onUpdate={handleUpdate} onDelete={(id) => { close(); handleDelete(id); }} />}
          </>
        )}

        {undo && (
          <div className="fv-undo" role="status">
            <span>Removed {undo.name}</span>
            <button onClick={handleUndo}>Undo</button>
          </div>
        )}
      </div>
    </>
  );
}

export default FavouritesPage;



// import "./styles.css";
// import LoadingPageSpinner from "../components/UI/LoadingPageSpinner";
// import { useMemo, useState } from "react";
// import Header from "../components/FavoritesPageComponents/Header";
// import CountryList from "../components/FavoritesPageComponents/CountryList";
// import CountryInfo from "../components/FavoritesPageComponents/CountryInfo";
// import AppNavigation from "../components/UI/AppNavigation";
// import { useDispatch, useSelector } from "react-redux";
// import { deleteFavCountry } from "../features/QuizSlice";
// import { useSearchParams } from "react-router-dom";
// import { LayoutDashboard, Loader, Loader2, LoaderCircle, LoaderPinwheel } from "lucide-react";

// function FavouritesPage() {
//   const userFavCounries = useSelector(s => s.user.favouriteCountries);

//   const [filter, setFilter] = useState(`All`);
//   const [sort, setSort] = useState(`default`);
//   const [search, setSearch] = useState(``);

//   const [filterBox, setFilterBox] = useState(false);
//   const [sortBox, setSortBox] = useState(false);
//   const dispatch = useDispatch()

  
  

//   function handleDelete(id) {
//     dispatch(deleteFavCountry(id))
//   }

//   const show = useMemo(() => {
//     let result = [...userFavCounries];

//     // FILTER
//     if (filter === "Visited") {
//       result = result.filter((c) => c.visited === "yes");
//     }

//     if (filter === "Want to visit") {
//       result = result.filter((c) => c.hopeToVisit === "yes");
//     }

//     // SORT
//     if (sort === "name") {
//       result.sort((a, b) => a.name.localeCompare(b.name));
//     }

//     if (sort === "rate") {
//       result.sort((a, b) => b.rating - a.rating);
//     }

//     // SEARCH
//     if (search.trim().length > 0) {
//       const searchTerm = search.trim().toLowerCase();
//       result = result.filter((c) => c.name.toLowerCase().includes(searchTerm));
//     }

//     return result;
//   }, [userFavCounries, filter, sort, search]);


//   const [params] = useSearchParams()
//   const countryUrl = params?.get(`country`);
//   const currCountry =  show.find(c => c?.name?.toLowerCase() === countryUrl?.toLowerCase())

 


//   return (
//     <>
//     <AppNavigation />
//     <div className="page">
//       <h3>Favourites</h3>

//       {show.length === 0 && search.length === 0 && filter === `All` && sort === `default` ? (
//         <LoadingPageSpinner
//         spin={false}
//           type="full"
//           msg="No countries saved yet. Start exploring 🌍"
//         />
//       ) : (
//         <>
//           <Header
//             search={search}
//             setSearch={setSearch}
//             setFilter={setFilter}
//             setSort={setSort}
//             filter={filter}
//             sort={sort}
//             filterBox={filterBox}
//             setFilterBox={setFilterBox}
//             sortBox={sortBox}
//             setSortBox={setSortBox}
//           />

//           {show?.map((country) => (
//             <CountryList
//               key={country.id}
//               country={country}
//               handleDelete={handleDelete}
//             />
//           ))}
//           {<CountryInfo country={currCountry} url={countryUrl} />}
//         </>
//       )}
//     </div>
//     </>
//   );
// }

// export default FavouritesPage;

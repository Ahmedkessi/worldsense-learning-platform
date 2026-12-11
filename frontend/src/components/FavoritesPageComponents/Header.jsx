import { Download, LayoutGrid, List, Search, XCircle } from "lucide-react";
import "./styles.css";

const FILTERS = ["All", "Visited", "Want to visit"];

function Header({ search, setSearch, filter, setFilter, sort, setSort, view, setView, continent, setContinent, continents, count, total, onExport }) {
  return (
    <div className="fv-head">
      <div className="fv-search">
        <Search size={16} />
        <input value={search} type="text" placeholder="Search name, capital, continent or tag…" onChange={(e) => setSearch(e.target.value)} aria-label="Search favourites" />
        {search && <button onClick={() => setSearch("")} aria-label="Clear search"><XCircle size={16} /></button>}
      </div>

      <div className="fv-filters">
        <div className="fv-seg" role="tablist">
          {FILTERS.map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="default">Sort: Saved order</option>
          <option value="recent">Sort: Recently saved</option>
          <option value="name">Sort: Name A–Z</option>
          <option value="rate">Sort: Highest rated</option>
          <option value="population">Sort: Population</option>
          <option value="progress">Sort: Learning score</option>
        </select>

        <select value={continent} onChange={(e) => setContinent(e.target.value)} aria-label="Continent">
          <option value="All">All continents</option>
          {continents.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <div className="fv-seg fv-seg-icons">
          <button className={view === "grid" ? "on" : ""} onClick={() => setView("grid")} aria-label="Grid view"><LayoutGrid size={16} /></button>
          <button className={view === "list" ? "on" : ""} onClick={() => setView("list")} aria-label="List view"><List size={16} /></button>
        </div>

        <div className="fv-export">
          <button className="fv-btn" onClick={() => onExport("csv")} title="Download CSV"><Download size={14} /> CSV</button>
          <button className="fv-btn" onClick={() => onExport("json")} title="Download JSON"><Download size={14} /> JSON</button>
        </div>
      </div>
      <p className="fv-count">Showing {count} of {total}</p>
    </div>
  );
}

export default Header;



//-------------------------------------------------------------------

// import { useNavigate } from "react-router-dom";
// import "./styles.css";
// import { Search, XCircle } from "lucide-react";


// function Header({setFilter, setSort, filter, 
//               sort, search, setSearch,
//               filterBox, setFilterBox, sortBox, setSortBox
// }) {
//   const navigate = useNavigate();

//   function handleFilter(value) {
//     navigate()
//     setFilter(()=> value); 
//     setFilterBox(false)
//   }

//   function hanldeSort(value) {
//     navigate()
//     setSort(()=> value);
//     setSortBox(false)
//   }


//   function handleFilterBox() {
//     setFilterBox((filter)=> !filter)
//     setSortBox(false)
//   }

//   function handlerSortBox() {
//     setSortBox(sort => !sort)
//     setFilterBox(false)
//   }


//   return(
//     <div className="headFav">
//       <div className="flex items-center relative">
//             <Search className="max-h-[20px] max-w-[20px] absolute ml-2 cursor-pointer" />
//             <input value={search} className="border border-b-gray-500 outline-0 text-[0.8rem] w-full py-1 rounded-[4px] px-3 pl-8 pr-8 bg-black" type="text" placeholder="Search country..."
//                 onChange={(e)=> setSearch(()=> e.target.value)} />
//             {search.length > 0 && <XCircle className="max-h-[20px] max-w-[20px] absolute ml-2 right-2 cursor-pointer" 
//             onClick={()=> setSearch(``)}/>}
//       </div>

//         <div className="selectBox">
//           <div>
//             <p className="output" onClick={handleFilterBox}>{filter}</p>
//             {filterBox && 
//             <div className="select">
//               <div className="option" onClick={()=> handleFilter(`All`)}>All</div>
//               <div className="option" onClick={()=> handleFilter(`Visited`)}>visited</div>
//               <div className="option" onClick={()=> handleFilter(`Want to visit`)}>want to visit</div>
//             </div>
//             }
//           </div>

//           <div>
//             <p className="output" onClick={handlerSortBox}>{sort[0].toUpperCase()+sort.slice(1)}</p>
//             {sortBox && 
//             <div className="select">
//               <div className="option" onClick={()=>  hanldeSort("default")}>Default</div>
//               <div className="option" onClick={()=> hanldeSort("name")} >Name</div>
//               <div className="option" onClick={()=> hanldeSort("rate")}>Rate</div>
//             </div>
//             }
//           </div>
//         </div>
//     </div>
//   )
// }

// export default Header;
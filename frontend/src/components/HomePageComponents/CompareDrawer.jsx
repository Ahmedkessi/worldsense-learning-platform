import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useExplorer } from "../../hooks/ExplorerContext";
import { fmtArea, fmtFull } from "../../utils/helpers";
import "./styles.css";

const maxOf = (list, key) => Math.max(...list.map((c) => c[key] || 0));

function CompareDrawer() {
  const { compare, removeCompare, clearCompare } = useExplorer();
  const [open, setOpen] = useState(false);
  if (!compare.length) return null;

  const popMax = maxOf(compare, "population");
  const areaMax = maxOf(compare, "area");
  const denMax = maxOf(compare, "density");
  const rows = [
    ["Capital", (c) => c.capital || "—"],
    ["Continent", (c) => c.continent || "—"],
    ["Population", (c) => fmtFull(c.population), (c) => c.population && c.population === popMax && compare.length > 1],
    ["Area", (c) => fmtArea(c.area), (c) => c.area && c.area === areaMax && compare.length > 1],
    ["Density", (c) => (c.density ? `${fmtFull(c.density)} /km²` : "—"), (c) => c.density && c.density === denMax && compare.length > 1],
    ["Languages", (c) => c.languages.slice(0, 3).join(", ") || "—"],
    ["Currency", (c) => c.currencies.join(", ") || "—"],
    ["Time zones", (c) => c.timezones || "—"],
  ];

  return (
    <aside className={`ws-compare ${open ? "open" : ""}`} aria-label="Compare countries">
      <button className="ws-compare-bar" onClick={() => setOpen((o) => !o)}>
        <span>⚖️ Compare ({compare.length}/3)</span>
        <span className="ws-compare-flags">{compare.map((c) => <i key={c.id}>{c.emoji || "🏳️"}</i>)}</span>
        {open ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
      </button>
      {open && (
        <div className="ws-compare-body">
          <div className="ws-table-wrap">
            <table>
              <thead>
                <tr>
                  <th />
                  {compare.map((c) => (
                    <th key={c.id}>
                      {c.flag && <img src={c.flag} alt="" />}
                      <div>{c.name}</div>
                      <button className="ws-icon-btn" onClick={() => removeCompare(c.id)} aria-label={`Remove ${c.name}`}><X size={14} /></button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, get, best]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {compare.map((c) => <td key={c.id} className={best && best(c) ? "best" : ""}>{get(c)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="ws-link" onClick={clearCompare}>Clear all</button>
        </div>
      )}
    </aside>
  );
}

export default CompareDrawer;

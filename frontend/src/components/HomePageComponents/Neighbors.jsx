import { useEffect, useState } from "react";
import { useLocation } from "../../hooks/LocationContext";
import { fetchBorders } from "../../utils/countryApi";
import "./styles.css";

function Neighbors() {
  const { country, selectByCode } = useLocation();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const key = (country?.borders || []).join(",");

  useEffect(() => {
    if (!key) { setList([]); return; }
    const ctrl = new AbortController();
    setLoading(true);
    fetchBorders(key.split(","), ctrl.signal)
      .then((l) => !ctrl.signal.aborted && setList(l))
      .catch(() => !ctrl.signal.aborted && setList([]))
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [key]);

  if (!country) return null;
  return (
    <article className="ws-card ws-neigh">
      <p className="ws-eyebrow">🧭 Neighbours {list.length > 0 && `(${list.length})`}</p>
      {!key ? (
        <p className="ws-dim">{country.landlocked === false ? "No land borders — an island or isolated nation 🏝️" : "No land borders listed for this country."}</p>
      ) : loading && !list.length ? (
        <p className="ws-dim">Loading neighbours…</p>
      ) : (
        <div className="ws-chips">
          {list.map((b) => (
            <button key={b.cca3} className="ws-chip" onClick={() => selectByCode(b.cca3)} title={`Explore ${b.name}`}>
              {b.flag && <img src={b.flag} alt="" />} {b.name}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

export default Neighbors;

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import { fetchRates } from "../../utils/countryApi";
import "./styles.css";

const BASES = ["USD", "EUR", "GBP", "AED", "SAR", "CNY", "JPY", "KES"];

function money(v, cur) {
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency: cur, maximumFractionDigits: v < 10 ? 2 : 0 }).format(v); }
  catch { return `${v.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${cur}`; }
}

function CurrencyConverter() {
  const { country } = useLocation();
  const [rates, setRates] = useState(null);
  const [err, setErr] = useState("");
  const [amount, setAmount] = useState("100");
  const [base, setBase] = useState("USD");
  const [target, setTarget] = useState("");
  const [flip, setFlip] = useState(false);

  const codes = useMemo(() => (country?.currencies || []).map((c) => c.code).filter(Boolean), [country]);
  useEffect(() => { setTarget(codes[0] || ""); }, [codes]);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchRates(ctrl.signal).then(setRates).catch((e) => e.name !== "AbortError" && setErr("Exchange rates are unavailable right now."));
    return () => ctrl.abort();
  }, []);

  if (!country) return null;
  const a = parseFloat(amount);
  const from = flip ? target : base;
  const to = flip ? base : target;
  const ok = rates && rates[from] && rates[to] && Number.isFinite(a);
  const result = ok ? (a / rates[from]) * rates[to] : null;
  const unit = ok ? (1 / rates[from]) * rates[to] : null;

  return (
    <article className="ws-card ws-conv">
      <p className="ws-eyebrow">💱 Currency converter</p>
      {err && <p className="ws-error">{err}</p>}
      {!codes.length ? (
        <p className="ws-dim">No currency information for {country.name}.</p>
      ) : (
        <>
          {codes.length > 1 && (
            <div className="ws-tabs">{codes.map((c) => <button key={c} className={target === c ? "on" : ""} onClick={() => setTarget(c)}>{c}</button>)}</div>
          )}
          <div className="ws-conv-row">
            <input type="number" min="0" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount" />
            {flip ? <span className="ws-code">{target}</span> : (
              <select value={base} onChange={(e) => setBase(e.target.value)} aria-label="From currency">{BASES.map((b) => <option key={b}>{b}</option>)}</select>
            )}
            <button className="ws-icon-btn" onClick={() => setFlip((f) => !f)} aria-label="Swap"><ArrowLeftRight size={16} /></button>
            {flip ? (
              <select value={base} onChange={(e) => setBase(e.target.value)} aria-label="To currency">{BASES.map((b) => <option key={b}>{b}</option>)}</select>
            ) : <span className="ws-code">{target}</span>}
          </div>
          {ok ? (
            <>
              <p className="ws-conv-out">{money(a, from)} = <b>{money(result, to)}</b></p>
              <p className="ws-dim ws-small">1 {from} ≈ {unit < 1 ? unit.toFixed(4) : unit.toFixed(2)} {to} · indicative rates, updated daily</p>
            </>
          ) : !err && <p className="ws-dim">{rates ? `No exchange rate available for ${to}.` : "Loading rates…"}</p>}
          <p className="ws-credit">Rates by <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">ExchangeRate-API</a></p>
        </>
      )}
    </article>
  );
}

export default CurrencyConverter;

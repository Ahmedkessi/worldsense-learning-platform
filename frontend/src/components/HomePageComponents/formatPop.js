import formatPopulationBase from "../../utils/formatPopulation";
export function formatPopulation(n) {
  try {
    const out = formatPopulationBase(n);
    if (out !== undefined && out !== null && out !== "") return out;
  } catch { /* fall through */ }
  return typeof n === "number" ? new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n) : "—";
}

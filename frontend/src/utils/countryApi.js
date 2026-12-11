// src/utils/countryApi.js — every network call about countries lives here.
import { toArray, density } from "./helpers";

const V5 = "https://api.restcountries.com/countries/v5";
//const V31 = "https://restcountries.com/v3.1";
const V5_KEY = import.meta.env.VITE_RESTCOUNTRIES_KEY;
const GEONAMES_USER = import.meta.env.VITE_GEONAMES_USER || "ahmedkessi";

/* ---------- tiny utils ---------- */
const get = (o, path) => path.split(".").reduce((a, k) => (a == null ? undefined : a[k]), o);
const pick = (o, paths) => {
  for (const p of paths) {
    const v = get(o, p);
    if (v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length)) return v;
  }
  return undefined;
};
const num = (v) => {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};
const str = (v) => (typeof v === "string" ? v : null);
const nameOf = (x) => (typeof x === "string" ? x : x?.name ?? x?.common ?? x?.label ?? null);

async function fetchJson(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

//const v5Headers = () => ({ Authorization: `Bearer ${V5_KEY}` });
const v5Headers = () => {
  if (!V5_KEY) {
    throw new Error(
      "Missing VITE_RESTCOUNTRIES_KEY. Check your environment variables."
    );
  }

  return {
    Authorization: `Bearer ${V5_KEY}`,
  };
};

/* ---------- normalisation: v5 AND v3.1 -> one internal shape ---------- */
function finalize(c) {
  c.density = density(c.population, c.area);
  // backwards-compat aliases for code that used the raw v3.1 shape
  c.names = { common: c.name, official: c.official };
  c.flags = { png: c.flagPng, svg: c.flagSvg, alt: `Flag of ${c.name}` };
  c.continents = c.continent ? [c.continent] : [];
  return c;
}

export function normalizeCountry(raw) {
  if (!raw) return null;
  const name = str(pick(raw, ["names.common", "name.common", "name"]));
  if (!name) return null;

  const coords = pick(raw, ["coordinates", "geography.coordinates", "location.coordinates"]);
  let latlng = Array.isArray(raw.latlng) && raw.latlng.length === 2 ? raw.latlng.map(num) : null;
  if (!latlng && coords) {
    const lat = Array.isArray(coords) ? num(coords[0]) : num(coords.lat ?? coords.latitude);
    const lng = Array.isArray(coords) ? num(coords[1]) : num(coords.lng ?? coords.lon ?? coords.longitude);
    if (lat !== null && lng !== null) latlng = [lat, lng];
  }
  if (latlng && latlng.some((v) => v === null)) latlng = null;

  const currenciesRaw = pick(raw, ["currencies", "economy.currencies"]);
  const currencies = (Array.isArray(currenciesRaw)
    ? currenciesRaw.map((c) => ({ code: c?.code ?? c?.alpha_3 ?? "", name: nameOf(c) || "", symbol: c?.symbol || "" }))
    : Object.entries(currenciesRaw || {}).map(([code, c]) => ({ code, name: nameOf(c) || code, symbol: c?.symbol || "" }))
  ).filter((c) => c.name || c.code);

  const idd = raw.idd;
  const calling = idd?.root
    ? idd.root + (idd.suffixes?.length === 1 ? idd.suffixes[0] : "")
    : str(pick(raw, ["codes.calling", "codes.calling_code", "calling_code"]));

  const flagEmojiRaw = pick(raw, ["flag.emoji", "flag"]);
  const c = {
    id: str(pick(raw, ["codes.alpha_3", "cca3"])) || name,
    name,
    official: str(pick(raw, ["names.official", "name.official"])) || name,
    cca2: str(pick(raw, ["codes.alpha_2", "cca2"])) || "",
    cca3: str(pick(raw, ["codes.alpha_3", "cca3"])) || "",
    flagPng: str(pick(raw, ["flags.png", "flag.url_png", "flag.png"])) || "",
    flagSvg: str(pick(raw, ["flags.svg", "flag.url_svg", "flag.svg"])) || "",
    flagEmoji: str(flagEmojiRaw) || "",
    region: str(pick(raw, ["region", "geography.region"])) || "",
    subregion: str(pick(raw, ["subregion", "geography.subregion"])) || "",
    continent: str(pick(raw, ["continents.0", "continent", "geography.continent"])) || str(pick(raw, ["region"])) || "",
    capital: toArray(pick(raw, ["capital", "capitals", "geography.capital"])).map(nameOf).filter(Boolean),
    population: num(pick(raw, ["population", "demographics.population"])),
    area: num(pick(raw, ["area", "geography.area", "geography.area_km2"])),
    latlng,
    languages: toArray(pick(raw, ["languages", "demographics.languages", "culture.languages"])).map(nameOf).filter(Boolean),
    currencies,
    borders: toArray(pick(raw, ["borders", "geography.borders"]))
      .map((b) => (typeof b === "string" ? b : b?.alpha_3 || b?.code))
      .filter(Boolean),
    timezones: toArray(pick(raw, ["timezones", "time_zones", "geography.timezones"])).map(nameOf).filter(Boolean),
    landlocked: typeof pick(raw, ["landlocked", "geography.landlocked"]) === "boolean" ? pick(raw, ["landlocked", "geography.landlocked"]) : null,
    independent: typeof pick(raw, ["independent", "status.independent"]) === "boolean" ? pick(raw, ["independent", "status.independent"]) : null,
    unMember: typeof pick(raw, ["unMember", "memberships.un", "memberships.un_member"]) === "boolean" ? pick(raw, ["unMember", "memberships.un", "memberships.un_member"]) : null,
    driveSide: str(pick(raw, ["car.side", "driving_side", "traffic.side"])) || "",
    callingCode: calling || "",
    tld: str(toArray(pick(raw, ["tld", "internet.tld", "codes.tld"]))[0]) || "",
    startOfWeek: str(pick(raw, ["startOfWeek", "calendar.start_of_week"])) || "",
    demonym: str(pick(raw, ["demonyms.eng.m", "demonym", "demographics.demonym"])) || "",
    mapsUrl: str(pick(raw, ["maps.googleMaps", "links.google_maps", "links.maps"])) || "",
    coatOfArms: str(pick(raw, ["coatOfArms.svg", "coatOfArms.png", "coat_of_arms.url_svg", "flag.coat_of_arms"])) || "",
  };
  return finalize(c);
}

const isEmpty = (v) => v == null || v === "" || (Array.isArray(v) && !v.length);

/** If v5 lacked fields we could not map, fill the gaps from the public v3.1 record. */
// export async function enrichCountry(c, signal) {
//   if (!c?.cca3) return c;
//   const missing = !c.population || !c.capital.length || !c.currencies.length || !c.languages.length || !c.latlng;
//   if (!missing) return c;
//   try {
//     const json = await fetchJson(`${V31}/alpha/${c.cca3}`, { signal });
//     const alt = normalizeCountry(Array.isArray(json) ? json[0] : json);
//     if (!alt) return c;
//     const merged = { ...alt };
//     Object.entries(c).forEach(([k, v]) => { if (!isEmpty(v)) merged[k] = v; });
//     return finalize(merged);
//   } catch (e) {
//     if (e.name === "AbortError") throw e;
//     return c;
//   }
// }
export async function enrichCountry(c, signal) {
  // V5 already provides the complete country record.
  // No legacy API request is necessary.
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  return c;
}

/* ---------- search ---------- */
// export async function apiSearchCountries(query, signal) {
//   const q = (query || "").trim();
//   if (!q) return [];
//   if (V5_KEY) {
//     try {
//       const json = await fetchJson(`${V5}/names.common/${encodeURIComponent(q.toLowerCase())}`, { headers: v5Headers(), signal });
//       const objs = json?.data?.objects;
//       const list = Array.isArray(objs) ? objs.map(normalizeCountry).filter(Boolean) : [];
//       if (list.length) return list;
//     } catch (e) {
//       if (e.name === "AbortError") throw e;
//       // 401/403/404/429/network: fall back to the public v3.1 endpoint below
//     }
//   }
//   try {
//     const json = await fetchJson(`${V31}/name/${encodeURIComponent(q)}`, { signal });
//     return json.map(normalizeCountry).filter(Boolean);
//   } catch (e) {
//     if (e.status === 404) return [];
//     throw e;
//   }
// }
export async function apiSearchCountries(query, signal) {
  const q = (query || "").trim();

  if (!q) return [];

  const json = await fetchJson(
    `${V5}/name?q=${encodeURIComponent(q)}&limit=25`,
    {
      headers: v5Headers(),
      signal,
    }
  );

  const objects = json?.data?.objects || [];

  return objects
    .map(normalizeCountry)
    .filter(Boolean);
}



export function rankCountries(list, query) {
  const q = (query || "").trim().toLowerCase();
  const score = (c) => (c.name.toLowerCase() === q ? 0 : c.name.toLowerCase().startsWith(q) ? 1 : 2);
  return [...list].sort((a, b) => score(a) - score(b) || (b.population || 0) - (a.population || 0));
}


// export async function fetchCountryByCode(code, signal) {
//   const cc = (code || "").trim();
//   if (!cc) return null;
//   if (V5_KEY) {
//     try {
//       const prop = cc.length === 3 ? "codes.alpha_3" : "codes.alpha_2";
//       const json = await fetchJson(`${V5}/${prop}/${cc.toLowerCase()}`, { headers: v5Headers(), signal });
//       const obj = json?.data?.objects?.[0];
//       if (obj) return normalizeCountry(obj);
//     } catch (e) {
//       if (e.name === "AbortError") throw e;
//     }
//   }
//   const json = await fetchJson(`${V31}/alpha/${cc}`, { signal });
//   return normalizeCountry(Array.isArray(json) ? json[0] : json);
// }
export async function fetchCountryByCode(code, signal) {
  const cc = (code || "").trim().toUpperCase();

  if (!cc) return null;

  const prop =
    cc.length === 3 ? "codes.alpha_3" : "codes.alpha_2";

  const json = await fetchJson(
    `${V5}/${prop}/${encodeURIComponent(cc)}`,
    {
      headers: v5Headers(),
      signal,
    }
  );

  const obj = json?.data?.objects?.[0];

  return obj ? normalizeCountry(obj) : null;
}

// export async function fetchBorders(codes, signal) {
//   if (!codes?.length) return [];
//   const json = await fetchJson(`${V31}/alpha?codes=${codes.join(",")}&fields=name,cca3,flags`, { signal });
//   return json.map((c) => ({ cca3: c.cca3, name: c.name?.common, flag: c.flags?.png })).sort((a, b) => a.name.localeCompare(b.name));
// }
export async function fetchBorders(codes, signal) {
  if (!codes?.length) return [];

  const uniqueCodes = [...new Set(codes)].filter(Boolean);

  const results = await Promise.all(
    uniqueCodes.map(async (code) => {
      try {
        const country = await fetchCountryByCode(code, signal);

        if (!country) return null;

        return {
          cca3: country.cca3,
          name: country.name,
          flag: country.flagPng,
        };
      } catch (error) {
        if (error.name === "AbortError") throw error;

        console.error(`Failed to fetch border country ${code}:`, error);
        return null;
      }
    })
  );

  return results
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
}



/* ---------- reverse geocoding (map click / "detect me") ---------- */
export async function reverseGeocode(lat, lng, signal) {
  try {
    const d = await fetchJson(`https://secure.geonames.org/countrySubdivisionJSON?lat=${lat}&lng=${lng}&username=${GEONAMES_USER}`, { signal });
    if (d?.countryCode) return { code: d.countryCode, name: d.countryName, region: d.adminName1 || "" };
  } catch (e) {
    if (e.name === "AbortError") throw e;
  }
  try {
    const d = await fetchJson(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`, { signal });
    if (d?.countryCode) return { code: d.countryCode, name: d.countryName, region: d.principalSubdivision || "" };
  } catch (e) {
    if (e.name === "AbortError") throw e;
  }
  const err = new Error("NO_COUNTRY");
  err.code = "NO_COUNTRY";
  throw err;
}

/* ---------- Wikipedia ---------- */
export async function fetchWiki(title, signal) {
  const attempt = async (t) => {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, "_"))}?redirect=true`, { signal });
    return res.ok ? res.json() : null;
  };
  let d = await attempt(title);
  if (!d || d.type === "disambiguation") d = (await attempt(`${title} (country)`)) || d;
  if (!d) return null;
  return {
    title: d.title,
    extract: d.extract || "",
    description: d.description || "",
    thumbnail: d.thumbnail?.source || "",
    url: d.content_urls?.desktop?.page || "",
  };
}

/* ---------- Unsplash ---------- */
// export async function fetchPhotos(query, signal) {
//   if (!UNSPLASH_KEY) {
//     const e = new Error("Photos need an Unsplash key. Add VITE_UNSPLASH_KEY to your .env file.");
//     e.code = "NO_KEY";
//     throw e;
//   }
//   const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=14&orientation=landscape&content_filter=high`;
//   const json = await fetchJson(url, { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` }, signal });
//   const utm = "utm_source=worldsense&utm_medium=referral";
//   return (json.results || []).map((p) => ({
//     id: p.id,
//     src: p.urls?.regular,
//     thumb: p.urls?.small,
//     alt: p.alt_description || p.description || query,
//     author: p.user?.name || "Unknown",
//     authorUrl: p.user?.links?.html ? `${p.user.links.html}?${utm}` : "https://unsplash.com",
//     link: p.links?.html ? `${p.links.html}?${utm}` : "https://unsplash.com",
//   }));
// }

/* ---------- Unsplash Photos ---------- */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function fetchPhotos(query, signal) {
  const url = `${API_BASE_URL}/api/photos?query=${encodeURIComponent(query)}`;

  const response = await fetch(url, { signal });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.error || "Failed to load photos.");
  }

  return json.results || [];
}


/* ---------- exchange rates (free, no key) ---------- */
let ratesCache = { at: 0, rates: null };
export async function fetchRates(signal) {
  if (ratesCache.rates && Date.now() - ratesCache.at < 6 * 3600 * 1000) return ratesCache.rates;
  const d = await fetchJson("https://open.er-api.com/v6/latest/USD", { signal });
  if (d?.result !== "success" || !d.rates) throw new Error("Exchange rates unavailable");
  ratesCache = { at: Date.now(), rates: d.rates };
  return d.rates;
}

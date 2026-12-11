// Talks to backend (see server/youtubeRoute.js). Results are cached per country+category
// for the session, which protects YouTube API quota.
import { API_BASE } from "../../config";

const cache = new Map();

export async function fetchCountryVideo(countryName, category = "travel", hint = "") {
  const key = `${countryName}|${category}`;
  console.log('🚀 ~ key:', key);
  if (cache.has(key)) return cache.get(key);
  try {
    const url = `${API_BASE}/api/youtube?country=${encodeURIComponent(countryName)}&category=${encodeURIComponent(category)}&q=${encodeURIComponent(hint)}`;
    const res = await fetch(url);
    console.log('🚀 ~ res:', res);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const result = { videos: Array.isArray(data?.videos) ? data.videos : [], error: data?.error || "" };
    if (result.videos.length) cache.set(key, result);
    return result;
  } catch {
    return { videos: [], error: "Couldn't load videos. Please try again." };
  }
}







//----------------------------------------------------------
// import { API_BASE } from "../../config";

// export async function fetchCountryVideo(countryName) {
//   try {
//     const res = await fetch(`${API_BASE}/api/youtube?country=${encodeURIComponent(countryName)}`);
//     const data = await res.json();
//     return data;
//   } catch (err) {
//     return { videos: [], error:`Failed to load videos.`, selected: null };
//   }
// }

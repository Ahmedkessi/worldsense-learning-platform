// server/youtubeRoute.js — REFERENCE implementation of GET /api/youtube (Express, ES modules, Node 18+).
// Your existing route only knew `country`; this version adds `category` and caches results
// (YouTube search costs 100 quota units; the free quota is 10,000/day ≈ 100 uncached searches).
//
//   app.use(youtubeRouter)          // in your server entry
//   .env:  YOUTUBE_API_KEY=xxxxx
import "dotenv/config";
import express from "express";

const router = express.Router();
const KEY = process.env.YOUTUBE_API_KEY;
const TTL = 12 * 60 * 60 * 1000; // 12h
const cache = new Map();

const QUERY = {
  travel: (c) => `${c} travel guide`,
  news: (c) => `${c} news today`,
  lifestyle: (c) => `${c} lifestyle daily life`,
  people: (c) => `${c} people street interviews`,
  food: (c) => `${c} street food`,
  culture: (c) => `${c} culture traditions`,
  history: (c) => `${c} history documentary`,
  nature: (c) => `${c} nature landscapes`,
  animals: (c) => `${c} wildlife animals`,
  songs: (c) => `${c} popular songs music`,
  football: (c) => `${c} football highlights`,
  games: (c) => `${c} games`,
};

router.get("/api/youtube", async (req, res) => {
  const country = String(req.query.country || "").trim().slice(0, 80);
  const category = QUERY[req.query.category] ? req.query.category : "travel";
  if (!country) return res.status(400).json({ videos: [], error: "country is required" });
  if (!KEY) return res.status(500).json({ videos: [], error: "Server is missing YOUTUBE_API_KEY" });


  const cacheKey = `${country.toLowerCase()}|${category}`;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < TTL) return res.json({ videos: hit.videos });

  try {
    const params = new URLSearchParams({
      part: "snippet", type: "video", maxResults: "15", q: QUERY[category](country),
      safeSearch: "moderate", videoEmbeddable: "true", relevanceLanguage: "en", key: KEY,
    });
    const r = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ videos: [], error: data?.error?.message || "YouTube API error" });

    const videos = (data.items || []).filter((i) => i.id?.videoId).map((i) => ({
      videoId: i.id.videoId,
      title: i.snippet.title,
      description: i.snippet.description,
      thumbnail: i.snippet.thumbnails?.high?.url || i.snippet.thumbnails?.medium?.url || i.snippet.thumbnails?.default?.url,
      channel: i.snippet.channelTitle,
      publishTime: i.snippet.publishTime,
    }));
    cache.set(cacheKey, { at: Date.now(), videos });
    res.json({ videos });
  } catch (e) {
    res.status(500).json({ videos: [], error: "Failed to reach YouTube" });
  }
});

export default router;




// import express from "express";
// import fetch from "node-fetch";
// import cors from "cors";
// import dotenv from "dotenv";

// dotenv.config();

// const app = express();

// app.use(cors());
// app.use(express.json());

// const PORT = process.env.PORT || 5000;
// const YT_API_KEY = process.env.YOUTUBE_API_KEY;

// // Simple in-memory cache to reduce API calls
// const cache = {};

// // Default placeholder video if API fails or quota exceeded
// const PLACEHOLDER_VIDEO = {
//   videoId: "wRDkqHEhJJ9MH7EO",
//   title: "WorldSense Featured Video",
//   description: "Default video.",
//   channel: "WorldSense",
//   thumbnail: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRX1ek0dAYBA9NZSWsvPh1Vt0I2Arln6yPt_w&s"
// };

// // Health check
// app.get("/", (req, res) => {
//   res.send("WorldSense backend running ✅");
// });

// app.get("/api/youtube", async (req, res) => {
//   try {
//     const country = req.query.country?.trim();

//     if (!country) {
//       return res.status(400).json({ error: "Country required" });
//     }

//     // Return cache if exists
//     if (cache[country]) {
//       return res.json(cache[country]);
//     }

//     const query = `${country} travell`;

//     const url =
//       `https://www.googleapis.com/youtube/v3/search` +
//       `?part=snippet` +
//       `&type=video` +
//       `&maxResults=10` +
//       `&videoEmbeddable=true` +
//       `&safeSearch=strict` +
//       `&videoDuration=medium` + 
//       `&q=${encodeURIComponent(query)}` +
//       `&key=${YT_API_KEY}`;

//     const response = await fetch(url);
//     const data = await response.json();

//     // Handle quota exceeded
//     if (data.error && data.error.code === 403) {
//       console.warn("YouTube API quota exceeded, returning placeholder");
//       const result = {
//         videos: [PLACEHOLDER_VIDEO],
//         selected: PLACEHOLDER_VIDEO.videoId
//       };
//       cache[country] = result;
//       return res.json(result);
//     }

//     const videos = data.items || [];

//     const negativeWords = [
//       "war",
//       "attack",
//       "conflict",
//       "crime",
//       "famine",
//       "disaster",
//       "violence",
//       "terror",
//       "news",
//       "breaking",
//       "politics"
//     ];

//     const goodVideos = videos.filter((v) => {
//       const title = (v.snippet?.title || "").toLowerCase();
//       return !negativeWords.some((word) => title.includes(word));
//     });


//     const formatted = goodVideos.map((v) => ({
//       videoId: v.id.videoId,
//       title: v.snippet.title,
//       description: v.snippet.description,
//       channel: v.snippet.channelTitle,
//       publishTime: v.snippet.publishTime,
//       thumbnail: v.snippet.thumbnails?.high?.url
//     }));

//     // If no good videos, fallback to placeholder
//     const result = {
//       videos: formatted.length > 0 ? formatted : [PLACEHOLDER_VIDEO],
//       selected: formatted[0]?.videoId || PLACEHOLDER_VIDEO.videoId
//     };

//     // Cache result
//     cache[country] = result;

//     res.json(result);

//   } catch (err) {
//     console.error("YouTube API fetch error:", err);
//     res.json({
//       videos: [PLACEHOLDER_VIDEO],
//       selected: PLACEHOLDER_VIDEO.videoId
//     });
//   }
// });

// app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));

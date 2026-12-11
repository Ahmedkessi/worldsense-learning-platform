/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

// export default {
// 	async fetch(request, env, ctx) {
// 		return new Response("Hello World!");
// 	},
// };



const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    },
  });
}

async function getCached(cacheKey, maxAge, fetchData) {
  // Cloudflare edge cache is an optimization, not a requirement.
  try {
    const cached = await caches.default.match(cacheKey);
    if (cached) return cached;
  } catch {
    // Continue normally if cache is unavailable.
  }

  const data = await fetchData();

  const response = json(data, 200, {
    "Cache-Control": `public, max-age=${maxAge}`,
  });

  try {
    const cacheCopy = response.clone();
    caches.default.put(cacheKey, cacheCopy).catch(() => {});
  } catch {
    // The API still works if caching fails.
  }

  return response;
}

const YOUTUBE_QUERIES = {
  travel: (country) => `${country} travel guide`,
  news: (country) => `${country} news today`,
  lifestyle: (country) => `${country} lifestyle daily life`,
  people: (country) => `${country} people street interviews`,
  food: (country) => `${country} street food`,
  culture: (country) => `${country} culture traditions`,
  history: (country) => `${country} history documentary`,
  nature: (country) => `${country} nature landscapes`,
  animals: (country) => `${country} wildlife animals`,
  songs: (country) => `${country} popular songs music`,
  football: (country) => `${country} football highlights`,
  games: (country) => `${country} games`,
};

async function handleYouTube(request, env) {
  const url = new URL(request.url);

  const country = String(url.searchParams.get("country") || "")
    .trim()
    .slice(0, 80);

  const requestedCategory = url.searchParams.get("category");
  const category = YOUTUBE_QUERIES[requestedCategory]
    ? requestedCategory
    : "travel";

  if (!country) {
    return json(
      { videos: [], error: "country is required" },
      400
    );
  }

  if (!env.YOUTUBE_API_KEY) {
    return json(
      { videos: [], error: "Server is missing YOUTUBE_API_KEY" },
      500
    );
  }

  const cacheKey = new Request(url.toString(), { method: "GET" });

  return getCached(cacheKey, 43200, async () => {
    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: "15",
      q: YOUTUBE_QUERIES[category](country),
      safeSearch: "moderate",
      videoEmbeddable: "true",
      relevanceLanguage: "en",
      key: env.YOUTUBE_API_KEY,
    });

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params}`
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("YouTube API error:", response.status);

      throw new Error(
        data?.error?.message || "YouTube API request failed"
      );
    }

    const videos = (data.items || [])
      .filter((item) => item.id?.videoId)
      .map((item) => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail:
          item.snippet.thumbnails?.high?.url ||
          item.snippet.thumbnails?.medium?.url ||
          item.snippet.thumbnails?.default?.url,
        channel: item.snippet.channelTitle,
        publishTime: item.snippet.publishTime,
      }));

    return { videos };
  }).catch((error) => {
    console.error("YouTube route error:", error.message);

    return json(
      { videos: [], error: "Failed to retrieve YouTube videos." },
      502
    );
  });
}

async function handlePhotos(request, env) {
  const url = new URL(request.url);

  const query = String(url.searchParams.get("query") || "").trim();

  if (!query) {
    return json(
      { error: "A search query is required." },
      400
    );
  }

  if (query.length > 150) {
    return json(
      { error: "Search query is too long." },
      400
    );
  }

  if (!env.UNSPLASH_ACCESS_KEY) {
    console.error("UNSPLASH_ACCESS_KEY is missing.");

    return json(
      { error: "Photo service is not configured." },
      500
    );
  }

  const cacheKey = new Request(url.toString(), { method: "GET" });

  return getCached(cacheKey, 3600, async () => {
    const unsplashUrl = new URL(
      "https://api.unsplash.com/search/photos"
    );

    unsplashUrl.searchParams.set("query", query);
    unsplashUrl.searchParams.set("per_page", "14");
    unsplashUrl.searchParams.set("orientation", "landscape");
    unsplashUrl.searchParams.set("content_filter", "high");

    const response = await fetch(unsplashUrl, {
      headers: {
        Authorization: `Client-ID ${env.UNSPLASH_ACCESS_KEY}`,
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.error("Unsplash API error:", response.status);

      throw new Error("Unsplash API request failed");
    }

    const data = await response.json();
    const utm = "utm_source=worldsense&utm_medium=referral";

    const photos = (data.results || []).map((photo) => ({
      id: photo.id,
      src: photo.urls?.regular,
      thumb: photo.urls?.small,
      alt:
        photo.alt_description ||
        photo.description ||
        query,
      author: photo.user?.name || "Unknown",
      authorUrl: photo.user?.links?.html
        ? `${photo.user.links.html}?${utm}`
        : "https://unsplash.com",
      link: photo.links?.html
        ? `${photo.links.html}?${utm}`
        : "https://unsplash.com",
    }));

    return { results: photos };
  }).catch((error) => {
    console.error("Photo route error:", error.message);

    return json(
      { error: "Failed to load photos." },
      502
    );
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    if (request.method !== "GET") {
      return json({ error: "Method not allowed." }, 405);
    }

    const url = new URL(request.url);

    try {
      if (url.pathname === "/") {
        return json({
          status: "success",
          message: "WorldSense Cloudflare backend is running!",
        });
      }

      if (url.pathname === "/api/youtube") {
        return await handleYouTube(request, env);
      }

      if (url.pathname === "/api/photos") {
        return await handlePhotos(request, env);
      }

      return json({ error: "Route not found." }, 404);
    } catch (error) {
      console.error("Worker error:", error.message);

      return json({ error: "Internal server error." }, 500);
    }
  },
};

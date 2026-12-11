
import express from "express";

const router = express.Router();

router.get("/api/photos", async (req, res) => {
  try {
    const query = String(req.query.query || "").trim();

    if (!query) {
      return res.status(400).json({
        error: "A search query is required."
      });
    }

    if (query.length > 150) {
      return res.status(400).json({
        error: "Search query is too long."
      });
    }

    const accessKey = process.env.UNSPLASH_ACCESS_KEY;

    if (!accessKey) {
      console.error("UNSPLASH_ACCESS_KEY is missing.");
      return res.status(500).json({
        error: "Photo service is not configured."
      });
    }

    const url = new URL("https://api.unsplash.com/search/photos");

    url.searchParams.set("query", query);
    url.searchParams.set("per_page", "14");
    url.searchParams.set("orientation", "landscape");
    url.searchParams.set("content_filter", "high");

    const response = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${accessKey}`
      },
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      console.error("Unsplash API returned:", response.status);

      return res.status(502).json({
        error: "Unable to retrieve photos right now."
      });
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
        : "https://unsplash.com"
    }));

    return res.json({ results: photos });

  } catch (error) {
    console.error("Photo route error:", error.message);

    return res.status(500).json({
      error: "Failed to load photos."
    });
  }
});

export default router;

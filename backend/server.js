
import "dotenv/config";
import express from "express";
import cors from "cors";
import youtubeRouter from "./youtubeRoute.js";

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "WorldSense backend is running!"
  });
});

// YouTube API routes
app.use(youtubeRouter);

// Start server
app.listen(PORT, () => {
  console.log(`WorldSense backend running on port ${PORT}`);
});

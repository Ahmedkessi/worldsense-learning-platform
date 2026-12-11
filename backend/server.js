
import "dotenv/config";
import express from "express";
import cors from "cors";
import youtubeRouter from "./youtubeRoute.js";
import unsplashRouter from "./unsplashRoute.js";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "WorldSense backend is running!"
  });
});

app.use(youtubeRouter);
app.use(unsplashRouter);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`WorldSense backend running on port ${PORT}`);
});

// ---------------------------------------------------------------------------
// server.js — the Express app the React frontend talks to. This is the
// ONLY thing that ever connects to MongoDB directly (see db.js) — the
// browser only ever talks to this server over plain HTTP requests.
// ---------------------------------------------------------------------------

import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectToDatabase } from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import listingRoutes from "./routes/listingRoutes.js";

const app = express();

// NOTE: cors() with no options allows requests from any origin — fine for
// local development where the React app runs on a different port
// (localhost:5173) than this server (localhost:4000). Before deploying
// anywhere real, restrict this to your actual frontend's domain, e.g.
// cors({ origin: "https://your-real-domain.com" }).
app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
  res.json({ status: "ok", db: "connected" });
});

app.use("/api", authRoutes);
app.use("/api", listingRoutes);

const PORT = process.env.PORT || 4000;

connectToDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
      console.log(`Try: http://localhost:${PORT}/api/health`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });

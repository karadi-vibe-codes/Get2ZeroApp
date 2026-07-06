// ---------------------------------------------------------------------------
// db.js — the ONLY file in this project that should ever hold a MongoDB
// connection string. The React app never talks to MongoDB directly; it
// talks to this server over HTTP, and this server talks to MongoDB.
// That separation is the single most important security decision here —
// if the connection string ever ended up in browser code, anyone could
// read it from dev tools and connect to the database directly.
// ---------------------------------------------------------------------------

import mongoose from "mongoose";
import "dotenv/config";

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes("YOUR_DB_USER")) {
    throw new Error(
      "MONGODB_URI isn't set yet. Copy server/.env.example to server/.env " +
        "and fill in your real Atlas connection string — see README.md."
    );
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log("Connected to MongoDB Atlas.");
  return mongoose.connection;
}

export async function disconnectFromDatabase() {
  await mongoose.disconnect();
}

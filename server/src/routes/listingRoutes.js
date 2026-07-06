// ---------------------------------------------------------------------------
// listingRoutes.js — POST /api/listings
//
// Requires a valid login token (requireAuth) — only a logged-in user can
// list their own home, and the listing is always attached to whoever is
// actually logged in (req.userId), never to a userId the client claims.
// ---------------------------------------------------------------------------

import { Router } from "express";
import { Listing } from "../models/Listing.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// ---------------------------------------------------------------------------
// GET /api/listings — public (no login required), same as browsing the
// mock listings on the homepage. Used by the map to show real swap/rental
// listings alongside the fictional demo data.
// ---------------------------------------------------------------------------
router.get("/listings", async (req, res) => {
  try {
    const listings = await Listing.find({}, {
      address: 1,
      lat: 1,
      lng: 1,
      forSwap: 1,
      forRent: 1,
      pricePerNightUSD: 1,
      userId: 1,
      createdAt: 1,
    }).sort({ createdAt: -1 });

    res.json({ listings });
  } catch (err) {
    console.error("List listings error:", err);
    res.status(500).json({ error: "Something went wrong fetching listings." });
  }
});

router.post("/listings", requireAuth, async (req, res) => {
  const { address, forSwap, forRent, pricePerNightUSD, photos, lat, lng } = req.body || {};

  if (!address || typeof address.country !== "string" || !address.country.trim()) {
    return res.status(400).json({ error: "Address (with a country) is required." });
  }

  if (!forSwap && !forRent) {
    return res.status(400).json({ error: "Pick at least one: available for swap, or available for rent." });
  }

  if (forRent) {
    const price = Number(pricePerNightUSD);
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: "Enter a nightly price greater than $0 to offer this for rent." });
    }
  }

  const photoList = Array.isArray(photos) ? photos.slice(0, 5) : [];

  try {
    const listing = await Listing.create({
      userId: req.userId,
      address: {
        country: address.country,
        street: address.street || "",
        city: address.city || "",
        region: address.region || "",
        postalCode: address.postalCode || "",
      },
      lat: Number.isFinite(Number(lat)) ? Number(lat) : null,
      lng: Number.isFinite(Number(lng)) ? Number(lng) : null,
      forSwap: Boolean(forSwap),
      forRent: Boolean(forRent),
      pricePerNightUSD: forRent ? Number(pricePerNightUSD) : undefined,
      photos: photoList.map((name) => ({ originalFileName: String(name) })),
    });

    res.status(201).json({
      message: "Listing created.",
      listingId: listing._id,
      lat: listing.lat,
      lng: listing.lng,
    });
  } catch (err) {
    console.error("Create listing error:", err);
    res.status(500).json({ error: "Something went wrong creating your listing. Please try again." });
  }
});

export default router;

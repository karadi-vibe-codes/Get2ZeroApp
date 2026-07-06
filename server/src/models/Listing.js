// ---------------------------------------------------------------------------
// Listing — a home someone has offered up for a swap and/or a nightly
// rental. Separate collection from Profile/IdentityDocument since it's a
// different kind of data (about a property, not about identity), and one
// user could eventually have more than one listing.
//
// Photos: same deliberate placeholder pattern as the passport photo — only
// the filenames are recorded here, not the actual image files. Real photo
// storage (S3 or similar, with a CDN in front of it) is a separate next
// step, same reasoning as the passport photo.
// ---------------------------------------------------------------------------

import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    country: { type: String, required: true },
    street: String,
    city: String,
    region: String,
    postalCode: String,
  },
  { _id: false }
);

const listingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    address: { type: addressSchema, required: true },
    // Geocoded client-side (see AddHomePage.jsx) from the typed address so
    // the map can place and zoom to this listing. Null until/unless
    // geocoding succeeds — the listing still saves fine without it, it
    // just won't be placeable on the map yet.
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    forSwap: { type: Boolean, default: false },
    forRent: { type: Boolean, default: false },
    // Only meaningful when forRent is true — validated in the route, not
    // required at the schema level, since it depends on forRent's value.
    pricePerNightUSD: { type: Number, min: 0 },
    // Placeholder filenames only — see the file header note above.
    photos: {
      type: [{ originalFileName: String }],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: "A listing can have at most 5 photos.",
      },
      default: [],
    },
  },
  { timestamps: true }
);

export const Listing = mongoose.model("Listing", listingSchema);

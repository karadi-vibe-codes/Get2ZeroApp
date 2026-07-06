// ---------------------------------------------------------------------------
// Profile — personal info that ISN'T a login credential and ISN'T identity
// -verification material. Linked to a User by userId, kept in its own
// collection so a service that only needs "does this user exist / what's
// their name" never needs access to passport data at all.
// ---------------------------------------------------------------------------

import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    country: { type: String, required: true },
    // Generic field names on purpose — RegisterPage.jsx's dynamic address
    // layout (src/data/addressFormats.js) relabels these per country
    // ("State" vs "County" vs "Province/Prefecture" etc.), but they all
    // map onto the same four underlying fields.
    street: String,
    city: String,
    region: String,
    postalCode: String,
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    firstName: { type: String, required: true, trim: true },
    surname: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    nationality: { type: String, required: true, trim: true },
    phoneCountryCode: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    address: { type: addressSchema, required: true },
  },
  { timestamps: true }
);

export const Profile = mongoose.model("Profile", profileSchema);

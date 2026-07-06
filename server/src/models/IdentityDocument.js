// ---------------------------------------------------------------------------
// IdentityDocument — the most sensitive collection in this app. Passport
// number is stored ENCRYPTED (see src/utils/encryption.js), never in
// plaintext. The passport photo itself is NOT stored here — MongoDB
// documents cap out at 16MB and aren't meant for large binary files, and
// mixing encrypted blobs into the same store as everything else works
// against the "separate the sensitive stuff" goal. `photoIdStorage` is a
// placeholder for wherever that file actually ends up (e.g. S3/GCS with
// server-side encryption) — that's a deliberately deferred next step, not
// built yet.
//
// In a real deployment, this collection should have its own database
// role/credential, separate from the one your everyday API uses for Users
// and Profiles, so a bug or leaked credential elsewhere in the app can't
// reach passport data. Atlas supports custom database roles scoped to
// specific collections — worth setting up before this goes anywhere near
// real users.
//
// retentionExpiresAt + the TTL index below are the "deletion policy" made
// concrete: MongoDB will automatically delete a document once its
// retentionExpiresAt date is in the past. Adjust the retention period to
// whatever your actual policy ends up being (that's a legal/business
// decision, not just a technical default).
// ---------------------------------------------------------------------------

import mongoose from "mongoose";

const encryptedFieldSchema = new mongoose.Schema(
  {
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    ciphertext: { type: String, required: true },
  },
  { _id: false }
);

const identityDocumentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    passportNumberEncrypted: {
      type: encryptedFieldSchema,
      required: true,
    },
    photoIdStorage: {
      provider: { type: String, default: null }, // e.g. "s3" once wired up
      objectKey: { type: String, default: null }, // pointer, never the file itself
      uploadedAt: { type: Date, default: null },
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    retentionExpiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-deletes the document once retentionExpiresAt has passed.
identityDocumentSchema.index(
  { retentionExpiresAt: 1 },
  { expireAfterSeconds: 0 }
);

export const IdentityDocument = mongoose.model(
  "IdentityDocument",
  identityDocumentSchema
);

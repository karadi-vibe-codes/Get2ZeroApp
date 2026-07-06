// ---------------------------------------------------------------------------
// User — AUTH ONLY. Deliberately kept tiny and separate from personal info
// and identity documents. If this collection alone ever leaked, an attacker
// would get email + a bcrypt hash (not reversible in practice) — no name,
// no address, no passport data, because none of that lives here.
// ---------------------------------------------------------------------------

import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Never store a plaintext or reversibly-encrypted password. This is a
    // one-way bcrypt hash — see src/utils/passwords.js for how it's made.
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);

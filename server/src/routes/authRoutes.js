// ---------------------------------------------------------------------------
// authRoutes.js — POST /api/register
//
// This is the route the React form actually calls now. It writes to all
// three collections (User, Profile, IdentityDocument) as ONE atomic
// transaction — either everything saves, or none of it does. Without a
// transaction, a crash between "create the user" and "create their
// profile" would leave an orphaned account with no profile attached.
//
// The passport photo file itself is still NOT handled here — the form
// still only tracks the filename client-side (see RegisterPage.jsx). That
// remains a deliberately separate next step (needs real object storage,
// not a quick add-on to this route).
// ---------------------------------------------------------------------------

import { Router } from "express";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Profile } from "../models/Profile.js";
import { IdentityDocument } from "../models/IdentityDocument.js";
import { hashPassword, verifyPassword } from "../utils/passwords.js";
import { encryptField } from "../utils/encryption.js";
import { signToken } from "../utils/tokens.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// How long an identity document is kept before MongoDB auto-deletes it
// (see the TTL index in IdentityDocument.js). This number is a stand-in —
// swap it for your actual retention policy once you have one.
const RETENTION_YEARS = 1;

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

router.post("/register", async (req, res) => {
  const {
    firstName,
    surname,
    dateOfBirth,
    nationality,
    email,
    password,
    phoneCountryCode,
    phoneNumber,
    address, // { country, street, city, region, postalCode }
    passportNumber,
  } = req.body || {};

  // --- Validation --------------------------------------------------------
  const requiredStrings = {
    firstName,
    surname,
    nationality,
    email,
    password,
    phoneCountryCode,
    phoneNumber,
    passportNumber,
  };
  const missing = Object.entries(requiredStrings)
    .filter(([, value]) => !isNonEmptyString(value))
    .map(([key]) => key);

  if (!dateOfBirth) missing.push("dateOfBirth");
  if (!address || !isNonEmptyString(address.country)) missing.push("address.country");

  if (missing.length > 0) {
    return res.status(400).json({
      error: `Missing or empty required field(s): ${missing.join(", ")}`,
    });
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "That doesn't look like a valid email address." });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }

  // --- Write everything as one atomic transaction -------------------------
  const session = await mongoose.startSession();
  let createdUser;

  try {
    await session.withTransaction(async () => {
      const existing = await User.findOne({ email: email.toLowerCase() }).session(session);
      if (existing) {
        throw Object.assign(new Error("An account with that email already exists."), {
          statusCode: 409,
        });
      }

      const passwordHash = await hashPassword(password);
      const [user] = await User.create([{ email, passwordHash }], { session });
      createdUser = user;

      await Profile.create(
        [
          {
            userId: user._id,
            firstName,
            surname,
            dateOfBirth: new Date(dateOfBirth),
            nationality,
            phoneCountryCode,
            phoneNumber,
            address: {
              country: address.country,
              street: address.street || "",
              city: address.city || "",
              region: address.region || "",
              postalCode: address.postalCode || "",
            },
          },
        ],
        { session }
      );

      const retentionExpiresAt = new Date();
      retentionExpiresAt.setFullYear(retentionExpiresAt.getFullYear() + RETENTION_YEARS);

      await IdentityDocument.create(
        [
          {
            userId: user._id,
            passportNumberEncrypted: encryptField(passportNumber),
            retentionExpiresAt,
          },
        ],
        { session }
      );
    });

    res.status(201).json({
      message: "Account created.",
      userId: createdUser._id,
      email: createdUser.email,
    });
  } catch (err) {
    const statusCode = err.statusCode || (err.code === 11000 ? 409 : 500);
    const message =
      statusCode === 500
        ? "Something went wrong creating your account. Please try again."
        : err.message;

    if (statusCode === 500) {
      console.error("Registration error:", err);
    }
    res.status(statusCode).json({ error: message });
  } finally {
    await session.endSession();
  }
});

// ---------------------------------------------------------------------------
// POST /api/login
//
// Deliberately returns the SAME generic error for "no account with that
// email" and "wrong password" — telling those apart lets an attacker
// figure out which emails have accounts on your site (an "enumeration"
// attack), just by trying logins and seeing which error comes back.
// ---------------------------------------------------------------------------
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const genericError = { error: "Incorrect email or password." };

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json(genericError);
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json(genericError);
    }

    user.lastLoginAt = new Date();
    await user.save();

    const profile = await Profile.findOne({ userId: user._id });
    const token = signToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: profile ? profile.firstName : null,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

// ---------------------------------------------------------------------------
// GET /api/me
//
// Lets the frontend check "is my saved token still valid, and who does it
// belong to" — used when the app first loads, so a page refresh doesn't
// just blindly trust whatever's sitting in localStorage.
// ---------------------------------------------------------------------------
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ error: "Not logged in." });
    }

    const profile = await Profile.findOne({ userId: user._id });

    res.json({
      user: {
        id: user._id,
        email: user.email,
        firstName: profile ? profile.firstName : null,
      },
    });
  } catch (err) {
    console.error("GET /me error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;

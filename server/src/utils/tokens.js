// ---------------------------------------------------------------------------
// tokens.js — signs and verifies login tokens (JWTs).
//
// How this fits in: after a successful login, the server signs a token
// that says "this is user X, and this was signed by us." The browser
// stores that token and sends it back on future requests (in an
// Authorization header) instead of the password. The server can verify
// the token is genuine (using JWT_SECRET) without needing to look
// anything up — the signature itself proves it wasn't tampered with.
//
// This is different from encryption.js: a JWT's contents (userId, etc.)
// are NOT secret — anyone can decode and read them. The signature only
// proves authenticity, not confidentiality. Never put a password or
// passport number inside a token's payload.
// ---------------------------------------------------------------------------

import jwt from "jsonwebtoken";
import "dotenv/config";

const TOKEN_LIFETIME = "7d";

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.startsWith("YOUR_")) {
    throw new Error("JWT_SECRET isn't set in server/.env — see README.md.");
  }
  return secret;
}

export function signToken(userId) {
  return jwt.sign({ userId: userId.toString() }, getSecret(), {
    expiresIn: TOKEN_LIFETIME,
  });
}

/**
 * Returns the decoded payload (e.g. { userId, iat, exp }) if the token is
 * valid, or throws if it's missing, expired, or tampered with.
 */
export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

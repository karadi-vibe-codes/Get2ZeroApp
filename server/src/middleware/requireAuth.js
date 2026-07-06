// ---------------------------------------------------------------------------
// requireAuth.js — Express middleware that checks for a valid login token
// on the request before letting it through. Any route that needs to know
// "who is making this request" uses this.
// ---------------------------------------------------------------------------

import { verifyToken } from "../utils/tokens.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Not logged in." });
  }

  try {
    const payload = verifyToken(token);
    req.userId = payload.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
}

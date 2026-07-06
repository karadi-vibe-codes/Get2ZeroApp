// ---------------------------------------------------------------------------
// api.js — the ONLY file that talks to our Express server. Everything else
// in the React app should call functions from here rather than using
// fetch() directly, so there's one place to update if the server's
// address or error handling ever changes.
//
// This file never touches MongoDB or the encryption key directly — it just
// sends plain HTTP requests to our own server, which is the only thing
// with those credentials (see server/src/db.js).
// ---------------------------------------------------------------------------

// Assumes the server is running locally on its default port (see
// server/.env's PORT). If you deploy this somewhere else, this is the one
// line to change.
const API_BASE_URL = "http://localhost:4000";

async function handleJsonResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export async function registerUser(payload) {
  const response = await fetch(`${API_BASE_URL}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJsonResponse(response);
}

export async function loginUser({ email, password }) {
  const response = await fetch(`${API_BASE_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleJsonResponse(response);
}

// Asks the server "is this token still valid, and who does it belong to."
// Used on app load so a page refresh doesn't just blindly trust whatever
// is sitting in localStorage.
export async function fetchCurrentUser(token) {
  const response = await fetch(`${API_BASE_URL}/api/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJsonResponse(response);
}

// Requires a logged-in user — pass the token from useAuth().
export async function createListing(payload, token) {
  const response = await fetch(`${API_BASE_URL}/api/listings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJsonResponse(response);
}

// Public — no login needed, same as browsing the homepage.
export async function fetchListings() {
  const response = await fetch(`${API_BASE_URL}/api/listings`);
  return handleJsonResponse(response);
}

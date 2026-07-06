// ---------------------------------------------------------------------------
// config.example.js
//
// TEMPLATE FILE — this one is safe to commit to git.
//
// 1. Copy this file to "config.js" (same folder).
// 2. Fill in your own real keys in config.js.
// 3. config.js is listed in .gitignore, so your real keys never get committed.
//
// Never put real API keys/secrets directly in a file you plan to commit or
// share publicly. See README.md for how to create and restrict these keys.
// ---------------------------------------------------------------------------

// Google Maps JavaScript API key.
// Create one at https://console.cloud.google.com/google/maps-apis
// then restrict it to your domain + the "Maps JavaScript API".
export const GOOGLE_MAPS_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY";

// Firebase project config (from Firebase Console > Project settings > General).
export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

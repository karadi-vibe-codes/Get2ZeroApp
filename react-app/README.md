# App Get to Zero — React frontend

The React + Bootstrap frontend for the home-swap/rental app. Talks to the
Express + MongoDB backend in `../server` over HTTP — this app never holds
database credentials itself.

## 1. Install

```bash
cd react-app
npm install
```

## 2. Run it

You need **both** this app and the backend server running at the same
time, in two separate terminal tabs:

```bash
# Tab 1
cd server
npm run dev

# Tab 2
cd react-app
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Every time
you save a file, the page updates automatically (Vite's "hot reload").

## 3. Where everything lives

```
react-app/
├── src/
│   ├── main.jsx              Boots React, loads Bootstrap + Leaflet CSS
│   ├── App.jsx                Routes: /, /register, /login, /list-your-home
│   ├── api.js                  The ONLY file that calls the backend server
│   ├── index.css               All custom look-and-feel
│   ├── context/
│   │   └── AuthContext.jsx    Tracks who's logged in; login()/logout()
│   ├── data/
│   │   ├── listings.js         Fictional demo listing data
│   │   ├── countryCodes.js     Country names + phone codes (197 countries)
│   │   └── addressFormats.js   Per-country address field layouts
│   ├── utils/
│   │   ├── geocode.js           Address → lat/lng via free Nominatim API
│   │   └── geo.js                Distance-between-two-points math
│   ├── pages/
│   │   ├── HomePage.jsx         Search bar + map + listings grid
│   │   ├── RegisterPage.jsx     Full registration form (real backend call)
│   │   ├── LoginPage.jsx         Email/password login
│   │   └── AddHomePage.jsx      "List your home" form (swap/rent/photos)
│   └── components/
│       ├── TopNavbar.jsx          Nav bar; shows Sign in/Register or a
│       │                          logged-in greeting depending on auth state
│       ├── SearchFilterBar.jsx    Pill-shaped search/filter row
│       ├── SideRail.jsx           Left icon column
│       ├── MapPanel.jsx           Wraps the map + its overlay buttons
│       ├── LeafletMapView.jsx     The actual map (OpenStreetMap tiles)
│       ├── ListingsPanel.jsx      Header + card grid
│       ├── ListingCard.jsx        One listing card
│       ├── HomeSwapCtaCard.jsx    "[Name], list your home" prompt (logged in)
│       └── AdCard.jsx             Placeholder sponsored slot
```

## 4. What's real vs. still fake

**Real:** registration, login, and "list your home" all write to your
actual MongoDB database through the Express backend (passwords hashed,
passport numbers encrypted — see `../server/README.md`). The map is a
real, free OpenStreetMap map via Leaflet — no API key needed. Addresses
you type get geocoded (turned into map coordinates) for free via
Nominatim. When you list a home, the map zooms to it, marks it with a
house icon, and highlights nearby swap candidates.

**Still fake/deferred, on purpose:**
- Photo uploads (passport ID and home photos) only track filenames —
  the actual image files are never uploaded anywhere yet. Needs real
  object storage (S3 or similar) as a separate step.
- "Nearby swap candidates" partly draws from the fictional demo listings
  (`data/listings.js`) rather than only real ones, since there usually
  aren't enough real listings yet to demonstrate the feature. Worth
  revisiting once more real listings exist.
- The homepage's fictional listing cards (price/beds/baths cards) are
  static demo data, not tied to the real `Listing` database records yet.

## 5. A note on the map

We started with Google Maps, then switched to **Leaflet + OpenStreetMap +
Nominatim** — all free, no API key, no signup, no `.env` editing. If you
ever want fancier map styling than OpenStreetMap's default look, Mapbox
is the usual next step up (free tier, but does require an account).

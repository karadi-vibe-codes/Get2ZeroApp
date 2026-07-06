# App Get to Zero

A Bootstrap 5 real-estate search demo (map + listings + sign-up/login),
inspired by common real-estate listing sites but built with original layout
code, fictional listing data, and its own branding — not copied from, or
affiliated with, any specific company.

## What's in here

```
App Get to Zero/
├── index.html            Homepage: search bar, map, listing grid
├── property.html         Single-listing detail page
├── signup.html           Create-account form (Firebase Auth)
├── login.html            Log-in form (Firebase Auth)
├── css/style.css         Custom styles on top of Bootstrap
├── js/main.js            Renders listing cards + boots the Google Map
├── js/property.js        Renders the property.html detail view
├── js/auth.js            Firebase sign-up/login/logout + navbar state
├── js/listings-data.js   Mock/fictional listing data (swap for a real API)
├── js/config.example.js  Template for your API keys — safe to commit
├── js/config.js          YOUR real keys go here — git-ignored
└── .gitignore
```

## 1. Run it locally

Because the JS uses ES modules (`import`/`export`), you must serve the
files over `http://`, not open `index.html` directly with `file://`
(browsers block module imports from the filesystem).

Easiest options, from inside this folder:

```bash
# Option A: Python (already on most machines)
python3 -m http.server 8000

# Option B: Node
npx serve .
```

Then open `http://localhost:8000` in your browser.

## 2. Get a Google Maps API key

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a project (or pick an existing one).
3. Go to **APIs & Services > Library**, search for **Maps JavaScript API**,
   and click **Enable**.
4. Go to **APIs & Services > Credentials > Create Credentials > API key**.
5. Click **Restrict key**:
   - Under **Application restrictions**, choose **Websites** and add
     `localhost:8000/*` (for local dev) and your real domain later.
   - Under **API restrictions**, choose **Restrict key** and select only
     **Maps JavaScript API**.
6. Copy the key.
7. Copy `js/config.example.js` to `js/config.js` (if you haven't already)
   and paste your key into `GOOGLE_MAPS_API_KEY`.

Billing note: Google requires a billing account on the project even though
there's a recurring free monthly credit. Set a budget alert so you don't
get surprised.

## 3. Set up Firebase Authentication (sign-up/login)

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** and follow the prompts.
3. In your project, go to **Build > Authentication > Get started**.
4. Under **Sign-in method**, enable **Email/Password**.
5. Go to **Project settings** (gear icon) **> General**, scroll to
   **Your apps**, click the **</>** (web) icon, and register a web app.
6. Firebase will show you a config object — copy those values into
   `js/config.js` under `firebaseConfig`.
7. Still in the Firebase Console, go to **Authentication > Settings >
   Authorized domains** and make sure `localhost` is listed (it is by
   default) — add your real domain once you deploy.

That's it — `signup.html` and `login.html` will now create and sign in
real users. `js/auth.js` also toggles the navbar's "Sign in" button vs. the
account dropdown based on whether someone is logged in.

## 4. Security notes (read before you deploy or push to GitHub)

- `js/config.js` is listed in `.gitignore` on purpose — **never commit
  real API keys**. Commit `js/config.example.js` instead, and have anyone
  else working on this copy it to `js/config.js` and fill in their own
  values.
- Restrict both keys as described above (HTTP referrer restriction for
  Maps, Authorized Domains for Firebase). Restricting a key is what
  actually protects it — a key that's merely "hidden" in client-side code
  is still visible to anyone who opens dev tools.
- If you ever accidentally commit a real key, treat it as compromised:
  regenerate/rotate it in the console, don't just delete it from a future
  commit (it stays in git history).
- Firebase Authentication handles password hashing/storage for you — this
  demo doesn't (and shouldn't) touch raw passwords anywhere in this code.
- Before using this with real users or real listing data, add server-side
  validation for any form that writes data, and have a second person
  review the code (AI-assisted code should go through your normal
  review/CI process like any other change).

## 5. Where to go from here

- Replace `js/listings-data.js` with real calls to your own backend/API.
- Add a real "Favorites" feature backed by Firestore (Firebase's database),
  scoped to the signed-in user's UID.
- Add password-reset (`sendPasswordResetEmail`) and social sign-in
  (Google/Apple) — both are a few lines with the Firebase Auth SDK you
  already have wired up in `js/auth.js`.
- Swap the Bootstrap CDN links for a local copy or npm install if you want
  an offline build step.

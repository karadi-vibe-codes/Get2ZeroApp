// ---------------------------------------------------------------------------
// auth.js — Firebase Authentication (email/password).
// Loaded on every page so the navbar can reflect signed-in/out state, and
// also drives the sign-up/login forms when those elements exist on the page.
//
// Security notes:
// - firebaseConfig values are not secret in the way a server API key is —
//   they identify your Firebase project. Real protection comes from
//   Firebase Authorized Domains (Console > Authentication > Settings) and
//   Firestore/Realtime DB security rules, not from hiding this config.
// - Still, keep your real values only in js/config.js (git-ignored) and
//   commit js/config.example.js instead. See README.md.
// ---------------------------------------------------------------------------

import { firebaseConfig } from "./config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const configured = firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("YOUR_");

let auth = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
} else {
  console.warn(
    "Firebase is not configured yet. Add your real project config to js/config.js — see README.md."
  );
}

// ---------------------------------------------------------------------------
// Navbar auth state (present on every page)
// ---------------------------------------------------------------------------
function reflectAuthState(user) {
  const signedOutEl = document.getElementById("authSignedOut");
  const signedInEl = document.getElementById("authSignedIn");
  const emailEl = document.getElementById("authUserEmail");

  if (!signedOutEl || !signedInEl) return;

  if (user) {
    signedOutEl.classList.add("d-none");
    signedInEl.classList.remove("d-none");
    if (emailEl) emailEl.textContent = user.displayName || user.email;
  } else {
    signedOutEl.classList.remove("d-none");
    signedInEl.classList.add("d-none");
  }
}

if (auth) {
  onAuthStateChanged(auth, (user) => reflectAuthState(user));
} else {
  reflectAuthState(null);
}

document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "authLogoutBtn" && auth) {
    signOut(auth).then(() => {
      window.location.href = "index.html";
    });
  }
});

// ---------------------------------------------------------------------------
// Sign-up form (signup.html)
// ---------------------------------------------------------------------------
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("signupError");
    errorEl.classList.add("d-none");

    if (!auth) {
      errorEl.textContent = "Firebase isn't configured yet — see README.md.";
      errorEl.classList.remove("d-none");
      return;
    }

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const submitBtn = signupForm.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name) {
        await updateProfile(cred.user, { displayName: name });
      }
      window.location.href = "index.html";
    } catch (err) {
      errorEl.textContent = friendlyAuthError(err);
      errorEl.classList.remove("d-none");
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// ---------------------------------------------------------------------------
// Log-in form (login.html)
// ---------------------------------------------------------------------------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("loginError");
    errorEl.classList.add("d-none");

    if (!auth) {
      errorEl.textContent = "Firebase isn't configured yet — see README.md.";
      errorEl.classList.remove("d-none");
      return;
    }

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = "index.html";
    } catch (err) {
      errorEl.textContent = friendlyAuthError(err);
      errorEl.classList.remove("d-none");
    } finally {
      submitBtn.disabled = false;
    }
  });
}

function friendlyAuthError(err) {
  const map = {
    "auth/email-already-in-use": "That email already has an account. Try logging in instead.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/weak-password": "Password should be at least 6 characters.",
    "auth/user-not-found": "No account found with that email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/invalid-credential": "Incorrect email or password.",
  };
  return map[err.code] || "Something went wrong. Please try again.";
}

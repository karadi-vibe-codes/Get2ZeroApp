import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, fetchCurrentUser } from "../api.js";

// AuthContext — the one place that knows "who's logged in right now."
// Any component can call useAuth() to read the current user/token or
// trigger login/logout, instead of passing this state down through props.
const AuthContext = createContext(null);

const TOKEN_STORAGE_KEY = "homeswap_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, check if we have a saved token, and if so, ask the
  // server whether it's still valid rather than trusting it blindly —
  // localStorage is just a place to remember the token between visits,
  // not proof that it still works (it could be expired, or the account
  // could have been removed since).
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!savedToken) {
      setLoading(false);
      return;
    }

    fetchCurrentUser(savedToken)
      .then((data) => {
        setUser(data.user);
        setToken(savedToken);
      })
      .catch(() => localStorage.removeItem(TOKEN_STORAGE_KEY))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await loginUser({ email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setUser(data.user);
    setToken(data.token);
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>.");
  }
  return context;
}

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// TopNavbar — three-section layout (left links / centered logo / right links)
// so the logo stays dead-center no matter how the side links wrap, matching
// the reference layout. Right side swaps between Sign in/Register and a
// logged-in greeting based on AuthContext.

export default function TopNavbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="top-navbar bg-white border-bottom">
      <div className="container-fluid px-4 navbar-grid">
        <ul className="nav-links-left d-none d-lg-flex list-unstyled mb-0 gap-4">
          <li><a className="nav-link-plain" href="#">Swap</a></li>
          <li><a className="nav-link-plain" href="#">Rent</a></li>
          <li><a className="nav-link-plain" href="#">Sell</a></li>
        </ul>

        <Link className="navbar-brand-center fw-bold d-flex align-items-center justify-content-center" to="/">
          <span className="brand-emerald">Get to Zero</span>
        </Link>

        <ul className="nav-links-right d-none d-lg-flex list-unstyled mb-0 align-items-center gap-3 justify-content-end">
          {user ? (
            <>
              <li className="nav-link-plain small">
                Hi, {user.firstName || user.email}
              </li>
              <li>
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={logout}>
                  Sign out
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link className="btn btn-primary rounded-pill px-4" to="/login">
                  Sign in
                </Link>
              </li>
              <li>
                <Link className="btn btn-outline-primary rounded-pill px-4" to="/register">
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

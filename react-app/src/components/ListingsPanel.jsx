import ListingCard from "./ListingCard.jsx";
import AdCard from "./AdCard.jsx";
import HomeSwapCtaCard from "./HomeSwapCtaCard.jsx";
import { LISTINGS } from "../data/listings.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ListingsPanel() {
  const { user } = useAuth();

  // Base layout: [card, card, ad, card, card, card, ...]. When logged in,
  // a personalized CTA is prepended as its own extra tile in front of
  // everything else.
  const firstTwo = LISTINGS.slice(0, 2);
  const rest = LISTINGS.slice(2);

  return (
    <div className="listings-panel">
      <div className="px-3 pt-3">
        <h5 className="fw-bold mb-0">Homes for Swap &amp; Rent</h5>
        <div className="d-flex justify-content-between align-items-center mt-1">
          <span className="text-muted">7,415 results</span>
          <div className="dropdown">
            <button
              className="btn btn-link btn-sm text-decoration-none dropdown-toggle"
              type="button"
              data-bs-toggle="dropdown"
            >
              Sort: Homes for You
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li><a className="dropdown-item" href="#">Newest</a></li>
              <li><a className="dropdown-item" href="#">Price (low to high)</a></li>
              <li><a className="dropdown-item" href="#">Price (high to low)</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="row g-3 p-3">
        {user && <HomeSwapCtaCard firstName={user.firstName} />}
        {firstTwo.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
        <AdCard />
        {rest.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
      </div>
    </div>
  );
}

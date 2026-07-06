import { Link } from "react-router-dom";

// HomeSwapCtaCard — a personalized prompt shown as the first grid tile
// when someone is logged in, inviting them to list their own home.
//
// Simplification worth knowing: this shows every time you're logged in,
// even if you've already listed a home — there's no "does this user
// already have a listing" check yet. That's a reasonable next refinement
// once there's a "my listings" view to check against.
export default function HomeSwapCtaCard({ firstName }) {
  return (
    <div className="col-12 col-md-6">
      <div className="cta-card d-flex flex-column align-items-center justify-content-center text-center p-4">
        <i className="bi bi-house-heart cta-card-icon mb-2"></i>
        <h5 className="fw-bold mb-2">
          {firstName ? `${firstName}, list your home` : "List your home"}
        </h5>
        <p className="small mb-3">
          Add your address and a few photos to offer it for a swap or a
          nightly rental.
        </p>
        <Link to="/list-your-home" className="btn btn-primary rounded-pill px-4">
          Get started
        </Link>
      </div>
    </div>
  );
}

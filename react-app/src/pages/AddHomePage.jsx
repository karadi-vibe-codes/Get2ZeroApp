import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { COUNTRY_CODES } from "../data/countryCodes.js";
import { getAddressLayout } from "../data/addressFormats.js";
import { useAuth } from "../context/AuthContext.jsx";
import { createListing } from "../api.js";
import { geocodeAddress } from "../utils/geocode.js";

const ADDRESS_COUNTRY_NAMES = COUNTRY_CODES.map((c) => c.country);
const MAX_PHOTOS = 5;

// AddHomePage — where a logged-in user lists their home for a swap and/or
// a nightly rental. Same deliberate limitation as the passport photo on
// the register form: photo FILENAMES are tracked for the UI, but the
// actual image files are never uploaded anywhere yet. Real photo storage
// is a separate next step.
export default function AddHomePage() {
  const { user, token, loading } = useAuth();
  const navigate = useNavigate();

  const [addressCountry, setAddressCountry] = useState("");
  const [forSwap, setForSwap] = useState(true);
  const [forRent, setForRent] = useState(false);
  const [photoNames, setPhotoNames] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const addressLayout = getAddressLayout(addressCountry);

  // Not logged in? Send them to log in first rather than showing a form
  // that will just fail on submit.
  if (!loading && !user) {
    return <Navigate to="/login" replace />;
  }

  function handlePhotosChange(e) {
    const files = Array.from(e.target.files || []).slice(0, MAX_PHOTOS);
    setPhotoNames(files.map((f) => f.name));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!addressCountry) {
      setErrorMessage("Please select a country for the address.");
      return;
    }
    if (!forSwap && !forRent) {
      setErrorMessage("Pick at least one: available for swap, or available for rent.");
      return;
    }

    const formData = new FormData(e.target);
    const address = { country: addressCountry };
    addressLayout.forEach((field) => {
      address[field.id] = formData.get(field.id) || "";
    });

    const pricePerNightUSD = formData.get("pricePerNightUSD");

    setSubmitting(true);
    try {
      // Turn the typed address into map coordinates before saving, so the
      // homepage map can zoom to it and place a marker. Uses OpenStreetMap's
      // free Nominatim service — no API key needed. If the address can't
      // be geocoded (typo, very new street, etc.), the listing still saves
      // fine, it just won't have a map position yet.
      const fullAddress = [address.street, address.city, address.region, address.postalCode, address.country]
        .filter(Boolean)
        .join(", ");
      const coords = await geocodeAddress(fullAddress);

      await createListing(
        {
          address,
          forSwap,
          forRent,
          pricePerNightUSD: forRent ? pricePerNightUSD : undefined,
          photos: photoNames,
          lat: coords?.lat,
          lng: coords?.lng,
        },
        token
      );

      setSuccessMessage("Your home has been listed!");
      setTimeout(() => {
        navigate("/", coords ? { state: { focusHome: coords } } : undefined);
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="register-wrapper">
      <div className="card register-card shadow-sm">
        <div className="card-body p-4">
          <h3 className="fw-bold mb-1">
            List your home{user ? `, ${user.firstName || ""}` : ""}
          </h3>
          <p className="text-muted mb-4">
            Add your address, a few photos, and how you'd like to offer your
            place. Photos aren't actually uploaded yet in this demo — only
            the filenames are recorded.
          </p>

          {errorMessage && (
            <div className="alert alert-danger" role="alert">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="alert alert-success" role="alert">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h6 className="fw-bold mb-3">Address</h6>

            <div className="mb-3">
              <label className="form-label" htmlFor="addressCountry">Country</label>
              <select
                className="form-select"
                id="addressCountry"
                value={addressCountry}
                onChange={(e) => setAddressCountry(e.target.value)}
                required
              >
                <option value="">Select a country</option>
                {ADDRESS_COUNTRY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {addressLayout.map((field) => (
              <div className="mb-3" key={field.id}>
                <label className="form-label" htmlFor={field.id}>
                  {field.label}
                </label>
                <input type="text" className="form-control" id={field.id} name={field.id} required />
              </div>
            ))}

            <hr className="my-4" />
            <h6 className="fw-bold mb-3">How would you like to offer it?</h6>

            <div className="form-check form-switch mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="forSwap"
                checked={forSwap}
                onChange={(e) => setForSwap(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="forSwap">
                Available for a home swap
              </label>
            </div>

            <div className="form-check form-switch mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="forRent"
                checked={forRent}
                onChange={(e) => setForRent(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="forRent">
                Available to rent
              </label>
            </div>

            {forRent && (
              <div className="mb-3">
                <label className="form-label" htmlFor="pricePerNightUSD">Price per night (USD)</label>
                <div className="input-group">
                  <span className="input-group-text">$</span>
                  <input
                    type="number"
                    className="form-control"
                    id="pricePerNightUSD"
                    name="pricePerNightUSD"
                    min="1"
                    step="1"
                    required={forRent}
                  />
                </div>
              </div>
            )}

            <hr className="my-4" />
            <h6 className="fw-bold mb-3">Photos</h6>

            <div className="mb-2">
              <label className="form-label" htmlFor="photos">
                Choose up to {MAX_PHOTOS} photos of your home
              </label>
              <input
                type="file"
                className="form-control"
                id="photos"
                accept="image/*"
                multiple
                onChange={handlePhotosChange}
              />
              {photoNames.length > 0 && (
                <div className="form-text">
                  Selected ({photoNames.length}/{MAX_PHOTOS}): {photoNames.join(", ")}
                </div>
              )}
              <div className="form-text">
                Demo only — these files aren't actually uploaded anywhere yet.
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100 mt-3" disabled={submitting}>
              {submitting ? "Listing your home…" : "List my home"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

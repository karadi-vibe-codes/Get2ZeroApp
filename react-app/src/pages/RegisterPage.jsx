import { useState } from "react";
import { COUNTRY_CODES } from "../data/countryCodes.js";
import { getAddressLayout } from "../data/addressFormats.js";
import { registerUser } from "../api.js";

// Reuses the same country names as the phone country-code list, so there's
// only one place that ever needs a new country added.
const ADDRESS_COUNTRY_NAMES = COUNTRY_CODES.map((c) => c.country);

// RegisterPage — now wired to a REAL backend (server/src/routes/authRoutes.js)
// which writes to MongoDB with encryption and password hashing. Two things
// are still NOT real yet, on purpose:
//   1. The passport photo upload — we track the filename for UX, but the
//      actual file is never sent anywhere. That needs real object storage
//      (S3 or similar), which is a separate step.
//   2. There's no login/session yet — a successful register just confirms
//      the account was created in the database.
export default function RegisterPage() {
  const [idFileName, setIdFileName] = useState("");
  const [addressCountry, setAddressCountry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const addressLayout = getAddressLayout(addressCountry);

  function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    setIdFileName(file ? file.name : "");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const formData = new FormData(e.target);

    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");
    if (password !== confirmPassword) {
      setErrorMessage("Password and confirm password don't match.");
      return;
    }

    // Build the address sub-object from whichever fields the current
    // country's layout is showing (street/city/region/postalCode).
    const address = { country: addressCountry };
    addressLayout.forEach((field) => {
      address[field.id] = formData.get(field.id) || "";
    });

    const payload = {
      firstName: formData.get("firstName"),
      surname: formData.get("surname"),
      dateOfBirth: formData.get("dob"),
      nationality: formData.get("nationality"),
      email: formData.get("email"),
      password,
      phoneCountryCode: formData.get("phoneCountryCode"),
      phoneNumber: formData.get("phone"),
      address,
      passportNumber: formData.get("passportNumber"),
    };

    setSubmitting(true);
    try {
      const result = await registerUser(payload);
      setSuccessMessage(`Account created for ${result.email}. (Saved for real, in MongoDB.)`);
      e.target.reset();
      setAddressCountry("");
      setIdFileName("");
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
          <h3 className="fw-bold mb-1">Create your account</h3>
          <p className="text-muted mb-4">
            This now saves for real to the database. Please use made-up
            test data, not a real passport, until file storage and
            verification are built out.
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
            <h6 className="fw-bold mb-3">Personal information</h6>

            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="firstName">First name</label>
                <input type="text" className="form-control" id="firstName" name="firstName" required />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="surname">Surname</label>
                <input type="text" className="form-control" id="surname" name="surname" required />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="dob">Date of birth</label>
                <input type="date" className="form-control" id="dob" name="dob" required />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="nationality">Nationality</label>
                <select className="form-select" id="nationality" name="nationality" defaultValue="" required>
                  <option value="" disabled>
                    Select a nationality
                  </option>
                  {ADDRESS_COUNTRY_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <hr className="my-4" />
            <h6 className="fw-bold mb-3">Account</h6>

            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email address</label>
              <input type="email" className="form-control" id="email" name="email" required />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="password">Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  minLength={8}
                  required
                />
                <div className="form-text">At least 8 characters.</div>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="confirmPassword">Confirm password</label>
                <input
                  type="password"
                  className="form-control"
                  id="confirmPassword"
                  name="confirmPassword"
                  minLength={8}
                  required
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-5 col-md-4">
                <label className="form-label" htmlFor="phoneCountryCode">Country code</label>
                <select
                  className="form-select"
                  id="phoneCountryCode"
                  name="phoneCountryCode"
                  defaultValue="+1"
                  required
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-7 col-md-8">
                <label className="form-label" htmlFor="phone">Phone number</label>
                <input
                  type="tel"
                  className="form-control"
                  id="phone"
                  name="phone"
                  placeholder="555 555 5555"
                  required
                />
              </div>
            </div>

            <hr className="my-4" />
            <h6 className="fw-bold mb-3">Home address</h6>

            <div className="mb-3">
              <label className="form-label" htmlFor="addressCountry">Country</label>
              <select
                className="form-select"
                id="addressCountry"
                name="addressCountryDisplay"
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
              <div className="form-text">
                The fields below reorder and relabel to roughly match how
                that country writes an address.
              </div>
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
            <h6 className="fw-bold mb-3">Identity verification</h6>

            <div className="mb-3">
              <label className="form-label" htmlFor="passportNumber">Passport number</label>
              <input type="text" className="form-control" id="passportNumber" name="passportNumber" required />
            </div>

            <div className="mb-2">
              <label className="form-label" htmlFor="photoId">
                Photo ID <span className="text-muted">(passport photo page)</span>
              </label>
              <input
                type="file"
                className="form-control"
                id="photoId"
                name="photoId"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                required
              />
              {idFileName && (
                <div className="form-text">Selected: {idFileName}</div>
              )}
              <div className="form-text">
                Still not actually uploaded anywhere — only the filename is
                tracked here. Real file storage is a separate next step.
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100 mt-3" disabled={submitting}>
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

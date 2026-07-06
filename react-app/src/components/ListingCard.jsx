const OFFER_LABELS = {
  swap: "Available for Swap",
  rent: "Available for Rent",
  both: "Swap or Rent",
};

export default function ListingCard({ listing }) {
  const { beds, baths, sqft, type, address, city, state, zip, tag, image, offer } = listing;

  return (
    <div className="col-12 col-md-6">
      <div className="listing-card">
        <div className="listing-img-wrap">
          <img src={image} alt={address} />
          <span className="listing-tag">{tag}</span>
          <button className="listing-fav-btn" aria-label="Save to favorites">
            <i className="bi bi-heart"></i>
          </button>
          <div className="listing-carousel-dots">
            <span className="dot active"></span>
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        </div>

        <div className="p-2 listing-card-body">
          <div className="d-flex justify-content-between align-items-start">
            <div className="listing-offer-badge">{OFFER_LABELS[offer] || "Available for Swap"}</div>
            <i className="bi bi-three-dots text-muted listing-kebab"></i>
          </div>
          <div className="small text-muted">
            {beds} bds | {baths} ba | {sqft.toLocaleString()} sqft | {type}
          </div>
          <div className="small">
            {address}, {city}, {state} {zip}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// property.js — renders a single listing's detail view based on the
// ?id= query param, using the same mock LISTINGS array as the homepage.
// ---------------------------------------------------------------------------

function formatPrice(n) {
  return "$" + n.toLocaleString("en-US");
}

function getIdFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get("id"));
}

function renderNotFound(container) {
  container.innerHTML = `
    <div class="text-center text-muted py-5">
      <i class="bi bi-house-x fs-1 d-block mb-2"></i>
      We couldn't find that listing.
      <div class="mt-2"><a href="index.html">Back to search results</a></div>
    </div>`;
}

function renderListing(container, l) {
  container.innerHTML = `
    <div class="row g-4">
      <div class="col-12">
        <img src="${l.image}" alt="${l.address}" class="property-hero" />
      </div>

      <div class="col-lg-8">
        <h2 class="fw-bold mb-1">${formatPrice(l.price)}</h2>
        <p class="text-muted mb-3">
          ${l.address}, ${l.city}, ${l.state} ${l.zip}
        </p>
        <ul class="list-inline mb-4">
          <li class="list-inline-item me-4"><strong>${l.beds}</strong> beds</li>
          <li class="list-inline-item me-4"><strong>${l.baths}</strong> baths</li>
          <li class="list-inline-item me-4"><strong>${l.sqft.toLocaleString()}</strong> sqft</li>
          <li class="list-inline-item"><strong>${l.type}</strong></li>
        </ul>

        <h5 class="fw-bold">About this home</h5>
        <p class="text-muted">
          This is placeholder description text for the demo listing at
          ${l.address}. Replace this block with real listing copy pulled
          from your own backend/database once one is connected.
        </p>
      </div>

      <div class="col-lg-4">
        <div class="card">
          <div class="card-body">
            <h6 class="fw-bold">Listed by</h6>
            <p class="mb-3">${l.broker}</p>
            <button class="btn btn-primary w-100 mb-2">Request a tour</button>
            <button class="btn btn-outline-secondary w-100">Contact agent</button>
          </div>
        </div>
      </div>
    </div>`;
}

const container = document.getElementById("propertyDetail");
const id = getIdFromQuery();
const listing = LISTINGS.find((l) => l.id === id);

if (listing) {
  renderListing(container, listing);
} else {
  renderNotFound(container);
}

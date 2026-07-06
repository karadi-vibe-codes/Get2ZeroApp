// ---------------------------------------------------------------------------
// main.js — loads Google Maps, renders map markers, and renders listing
// cards from the mock data in listings-data.js (loaded as a global before
// this module runs — see the <script> order in index.html).
// ---------------------------------------------------------------------------

import { GOOGLE_MAPS_API_KEY } from "./config.js";

const listingsContainer = document.getElementById("listingsContainer");
const listingsCountEl = document.getElementById("listingsCount");
const mapResultCountEl = document.getElementById("mapResultCount");

function formatPrice(n) {
  return "$" + n.toLocaleString("en-US");
}

// ---------------------------------------------------------------------------
// Render listing cards (right-hand panel)
// ---------------------------------------------------------------------------
function renderListings(listings) {
  if (!listingsContainer) return;

  listingsContainer.innerHTML = listings
    .map(
      (l) => `
    <div class="col-12 col-md-6">
      <div class="listing-card">
        <div class="listing-img-wrap">
          <a href="property.html?id=${l.id}">
            <img src="${l.image}" alt="${l.address}" />
          </a>
          <span class="listing-tag">${l.tag}</span>
          <button class="listing-fav-btn" aria-label="Save to favorites" data-fav-id="${l.id}">
            <i class="bi bi-heart"></i>
          </button>
          <div class="listing-carousel-dots">
            <span class="dot active"></span><span class="dot"></span><span class="dot"></span><span class="dot"></span>
          </div>
        </div>
        <div class="p-2 listing-card-body">
          <a href="property.html?id=${l.id}" class="d-block">
            <div class="d-flex justify-content-between align-items-start">
              <div class="listing-price">${formatPrice(l.price)}</div>
              <i class="bi bi-three-dots text-muted listing-kebab"></i>
            </div>
            <div class="small text-muted">
              ${l.beds} bds | ${l.baths} ba | ${l.sqft.toLocaleString()} sqft | ${l.type}
            </div>
            <div class="small">${l.address}, ${l.city}, ${l.state} ${l.zip}</div>
            <div class="small text-muted text-uppercase listing-broker">
              ${l.broker}
            </div>
          </a>
        </div>
      </div>
    </div>`
    )
    .join("");

  if (listingsCountEl) listingsCountEl.textContent = `${listings.length} results`;
  if (mapResultCountEl)
    mapResultCountEl.textContent = `${listings.length} of ${listings.length} homes`;
}

// Favorite button toggle (front-end only demo — wire to your own backend/DB
// if you want favorites to persist per signed-in user).
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".listing-fav-btn");
  if (!btn) return;
  const icon = btn.querySelector("i");
  icon.classList.toggle("bi-heart");
  icon.classList.toggle("bi-heart-fill");
  icon.classList.toggle("text-danger");
});

// ---------------------------------------------------------------------------
// Google Map + price markers
// ---------------------------------------------------------------------------
window.initMap = function initMap() {
  const center = { lat: 38.9, lng: -77.05 };
  const map = new google.maps.Map(document.getElementById("map"), {
    center,
    zoom: 11,
    mapId: "DEMO_MAP_ID",
    // Turning off Google's default chrome since the page draws its own
    // Schools/Draw/Commute/Map-type buttons over the map (see index.html).
    // Re-enable disableDefaultUI + wire real zoom/map-type controls to
    // those buttons once you're past the demo-data stage.
    disableDefaultUI: true,
    zoomControl: true,
    zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_BOTTOM },
  });

  LISTINGS.forEach((l) => {
    const marker = new google.maps.Marker({
      position: { lat: l.lat, lng: l.lng },
      map,
      label: {
        text: formatPrice(l.price),
        fontSize: "0px", // hide default label; we use a styled InfoWindow-less pin below
      },
    });

    const infoWindow = new google.maps.InfoWindow({
      content: `
        <div style="min-width:160px">
          <strong>${formatPrice(l.price)}</strong><br/>
          ${l.beds} bd | ${l.baths} ba | ${l.sqft.toLocaleString()} sqft<br/>
          ${l.address}<br/>
          <a href="property.html?id=${l.id}">View details</a>
        </div>`,
    });

    marker.addListener("click", () => infoWindow.open(map, marker));
  });
};

function loadGoogleMaps() {
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY.startsWith("YOUR_")) {
    document.getElementById("map").insertAdjacentHTML(
      "beforeend",
      `<div class="d-flex align-items-center justify-content-center h-100 text-center text-muted p-4">
         <div>
           <i class="bi bi-geo-alt fs-1 d-block mb-2"></i>
           Add a real Google Maps API key in <code>js/config.js</code><br/>
           to see the live map here. See README.md for setup steps.
         </div>
       </div>`
    );
    return;
  }

  const script = document.createElement("script");
  script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=initMap&loading=async`;
  script.async = true;
  document.head.appendChild(script);
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
renderListings(LISTINGS);
loadGoogleMaps();

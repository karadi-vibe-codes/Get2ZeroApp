import { useEffect, useRef } from "react";
import L from "leaflet";
import { LISTINGS, formatPrice } from "../data/listings.js";
import { distanceInMiles } from "../utils/geo.js";
import { fetchListings } from "../api.js";

const NEARBY_RADIUS_MILES = 50;
const DEFAULT_CENTER = { lat: 38.9, lng: -77.05 };

// Custom marker icons, built as inline SVG/HTML so nothing depends on an
// external image host (and so we sidestep a well-known Leaflet + bundler
// issue where its default marker image path breaks under Vite/webpack).
const HOUSE_ICON = L.divIcon({
  className: "leaflet-house-icon",
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
    <path d="M12 2 L2 10 H5 V21 H19 V10 H22 Z" fill="#50c878" stroke="#ffffff" stroke-width="1.2"/>
  </svg>`,
  iconSize: [40, 40],
  iconAnchor: [20, 36],
});

function dotIcon(color) {
  return L.divIcon({
    className: "leaflet-dot-icon",
    html: `<span style="display:block;width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,0.4);"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

const LISTING_DOT_ICON = dotIcon("#cc0000");
const SWAP_CANDIDATE_ICON = dotIcon("#28a745");

// LeafletMapView — free, no-API-key map using OpenStreetMap tiles.
//
// Two modes, same as before:
//   1. Default (no focusHome prop): shows the fictional demo listings plus
//      any real listings from the database, plain red dot markers.
//   2. Focus mode (focusHome = { lat, lng }, set by AddHomePage.jsx right
//      after listing a home): zooms in on that spot, marks it with the
//      house icon, and highlights nearby swap candidates (within
//      NEARBY_RADIUS_MILES) with a green marker.
//
// Same honest caveat as before: with only a couple of real listings so
// far, "nearby" candidates mostly come from the fictional demo data —
// worth revisiting once there are enough real listings to rely on those
// alone.
export default function LeafletMapView({ focusHome }) {
  const mapNodeRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    fetchListings()
      .catch(() => ({ listings: [] }))
      .then(({ listings: realListings }) => {
        if (cancelled || !mapNodeRef.current) return;

        const center = focusHome || DEFAULT_CENTER;
        const zoom = focusHome ? 13 : 11;

        const map = L.map(mapNodeRef.current, {
          center: [center.lat, center.lng],
          zoom,
          zoomControl: false,
        });
        mapInstanceRef.current = map;

        // Real zoom control, positioned where the old decorative +/-
        // buttons used to sit (see MapPanel.jsx) so there's exactly one
        // (working) zoom control instead of two overlapping ones.
        L.control.zoom({ position: "bottomright" }).addTo(map);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map);

        // Fictional demo listings — always shown, plain markers.
        LISTINGS.forEach((listing) => {
          if (listing.lat == null || listing.lng == null) return;
          L.marker([listing.lat, listing.lng], { icon: LISTING_DOT_ICON })
            .addTo(map)
            .bindPopup(
              `<strong>${formatPrice(listing.price)}</strong><br/>
               ${listing.beds} bd | ${listing.baths} ba | ${listing.sqft.toLocaleString()} sqft<br/>
               ${listing.address}, ${listing.city}, ${listing.state} ${listing.zip}`
            );
        });

        const geocodedRealListings = (realListings || []).filter(
          (l) => l.lat != null && l.lng != null
        );

        // Real listings — plain markers, unless we're in focus mode (where
        // swap candidates get a distinct icon below instead).
        if (!focusHome) {
          geocodedRealListings.forEach((listing) => {
            const label = [
              listing.forSwap ? "Available to swap" : null,
              listing.forRent ? `$${listing.pricePerNightUSD}/night` : null,
            ]
              .filter(Boolean)
              .join(" / ");
            L.marker([listing.lat, listing.lng], { icon: LISTING_DOT_ICON })
              .addTo(map)
              .bindPopup(
                `<strong>${label}</strong><br/>${listing.address?.street || ""}, ${listing.address?.city || ""}`
              );
          });
        }

        if (focusHome) {
          L.marker([focusHome.lat, focusHome.lng], { icon: HOUSE_ICON, zIndexOffset: 999 })
            .addTo(map)
            .bindPopup("Your home");

          const candidatePool = [
            ...LISTINGS.map((l) => ({
              lat: l.lat,
              lng: l.lng,
              label: `${l.address}, ${l.city}, ${l.state}`,
            })),
            ...geocodedRealListings
              .filter((l) => l.forSwap)
              .map((l) => ({
                lat: l.lat,
                lng: l.lng,
                label: `${l.address?.street || ""}, ${l.address?.city || ""}`,
              })),
          ];

          candidatePool
            .filter((candidate) => candidate.lat != null && candidate.lng != null)
            .filter(
              (candidate) =>
                distanceInMiles(focusHome, candidate) <= NEARBY_RADIUS_MILES
            )
            .forEach((candidate) => {
              L.marker([candidate.lat, candidate.lng], { icon: SWAP_CANDIDATE_ICON })
                .addTo(map)
                .bindPopup(`<strong>Available to swap</strong><br/>${candidate.label}`);
            });
        }
      });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [focusHome]);

  return <div ref={mapNodeRef} className="map-live" />;
}

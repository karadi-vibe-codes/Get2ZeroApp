import LeafletMapView from "./LeafletMapView.jsx";

// MapPanel — always shows the real map now. Leaflet + OpenStreetMap need
// no API key, so there's no more "placeholder until you add a key" state
// to manage here (that's why the old CSS placeholder / decorative pins
// are gone — see git history if you ever want them back).
//
// `focusHome`, if provided, is a { lat, lng } point to zoom in on (set by
// AddHomePage.jsx right after listing a home) — passed straight through
// to LeafletMapView.
export default function MapPanel({ focusHome }) {
  return (
    <div className="map-panel">
      <LeafletMapView focusHome={focusHome} />

      <div className="map-overlay-bottom-left">
        <button type="button" className="btn btn-light btn-sm map-overlay-btn">
          <i className="bi bi-signpost-split"></i> Commute times
        </button>
      </div>

      <div className="dropdown map-overlay-bottom-right">
        <button
          type="button"
          className="btn btn-light btn-sm dropdown-toggle map-overlay-btn"
          data-bs-toggle="dropdown"
        >
          Map
        </button>
        <ul className="dropdown-menu">
          <li><a className="dropdown-item" href="#">Map</a></li>
          <li><a className="dropdown-item" href="#">Satellite</a></li>
        </ul>
      </div>
    </div>
  );
}

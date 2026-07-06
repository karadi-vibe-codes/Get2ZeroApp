// SearchFilterBar — the pill-shaped search + filter row under the navbar.
// The dropdowns use plain Bootstrap data attributes (data-bs-toggle), which
// work automatically once bootstrap.bundle.min.js is loaded in main.jsx —
// no extra React state needed for them to open/close.

export default function SearchFilterBar() {
  return (
    <div className="search-filter-bar bg-white border-bottom">
      <div className="container-fluid px-4 py-2">
        <form className="d-flex flex-wrap gap-2 align-items-center">
          <div className="input-group search-input-group flex-grow-1" style={{ maxWidth: 420 }}>
            <span className="input-group-text bg-white">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Address, neighborhood, city, ZIP"
            />
          </div>

          <div className="dropdown">
            <button className="btn filter-pill dropdown-toggle" type="button" data-bs-toggle="dropdown">
              Price
            </button>
            <div className="dropdown-menu p-3" style={{ width: 260 }}>
              <label className="form-label small">Min price</label>
              <select className="form-select form-select-sm mb-2"><option>No min</option></select>
              <label className="form-label small">Max price</label>
              <select className="form-select form-select-sm"><option>No max</option></select>
            </div>
          </div>

          <div className="dropdown">
            <button className="btn filter-pill dropdown-toggle" type="button" data-bs-toggle="dropdown">
              Beds &amp; baths
            </button>
            <div className="dropdown-menu p-3" style={{ width: 260 }}>
              <label className="form-label small">Bedrooms</label>
              <select className="form-select form-select-sm mb-2"><option>Any</option></select>
              <label className="form-label small">Bathrooms</label>
              <select className="form-select form-select-sm"><option>Any</option></select>
            </div>
          </div>

          <div className="dropdown">
            <button className="btn filter-pill dropdown-toggle" type="button" data-bs-toggle="dropdown">
              Property type
            </button>
            <ul className="dropdown-menu">
              <li><a className="dropdown-item" href="#">Houses</a></li>
              <li><a className="dropdown-item" href="#">Townhomes</a></li>
              <li><a className="dropdown-item" href="#">Condos</a></li>
            </ul>
          </div>

          <div className="dropdown">
            <button className="btn filter-pill dropdown-toggle" type="button" data-bs-toggle="dropdown">
              <i className="bi bi-sliders me-1"></i> Filters
            </button>
            <div className="dropdown-menu p-3" style={{ width: 220 }}>
              <div className="form-check mb-1">
                <input className="form-check-input" type="checkbox" id="fPool" />
                <label className="form-check-label small" htmlFor="fPool">Has pool</label>
              </div>
              <div className="form-check mb-1">
                <input className="form-check-input" type="checkbox" id="fGarage" />
                <label className="form-check-label small" htmlFor="fGarage">Garage</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="fBasement" />
                <label className="form-check-label small" htmlFor="fBasement">Basement</label>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

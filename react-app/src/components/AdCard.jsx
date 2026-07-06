// AdCard — styled to match the regular listing cards (same image treatment,
// border, and card-body layout) so it blends into the grid the way a real
// sponsored listing would, rather than standing out as an obviously
// different shape. Content is a fictional canoeing outfitter (invented
// name) — swap in a real ad network's actual creative when you wire that
// up for real.
//
// The photo comes from LoremFlickr (a free placeholder-image service that
// pulls real, tagged Flickr photos by keyword) searching "canoe,paddling" —
// it'll show a different real canoeing photo on each page load. If it
// ever fails to load or shows something off-topic, swap the URL below for
// a fixed Unsplash photo instead.
export default function AdCard() {
  return (
    <div className="col-12 col-md-6">
      <div className="listing-card">
        <div className="listing-img-wrap">
          <img src="https://loremflickr.com/800/600/canoe,paddling" alt="People canoeing" />
          <span className="listing-tag">Ad</span>
        </div>

        <div className="p-2 listing-card-body">
          <h5 className="fw-bold mb-1">Paddle &amp; Pine Canoe Co.</h5>
          <div className="small text-muted mb-2">
            Renting a home somewhere new? Book a guided canoe trip on the
            nearest river or lake.
          </div>
          <button className="btn btn-primary btn-sm rounded-pill px-3">Learn more</button>
          <div className="small text-muted mt-2 ad-card-fineprint">Advertisement</div>
        </div>
      </div>
    </div>
  );
}

import { useLocation } from "react-router-dom";
import SearchFilterBar from "../components/SearchFilterBar.jsx";
import SideRail from "../components/SideRail.jsx";
import MapPanel from "../components/MapPanel.jsx";
import ListingsPanel from "../components/ListingsPanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";

// HomePage — everything that used to live directly in App.jsx before we
// added routing. TopNavbar stays outside this file (in App.jsx) so it
// shows up on every page, not just this one.
//
// `location.state.focusHome` is set by AddHomePage.jsx right after someone
// lists their home (via navigate("/", { state: { focusHome: {lat,lng} } }))
// — when present, it tells MapPanel/LeafletMapView to zoom to that spot and
// highlight nearby swap candidates instead of showing the default view.
export default function HomePage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const focusHome = location.state?.focusHome || null;

  return (
    <>
      {!loading && user && (
        <div className="welcome-banner px-4 py-2">
          Welcome{user.firstName ? `, ${user.firstName}` : ""}!
        </div>
      )}
      <SearchFilterBar />
      <div className="d-flex">
        <SideRail />
        <MapPanel focusHome={focusHome} />
        <ListingsPanel />
      </div>
    </>
  );
}

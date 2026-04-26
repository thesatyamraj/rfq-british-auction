import { NavLink, Route, Routes } from "react-router-dom";
import AuctionListPage from "./pages/AuctionListPage";
import AuctionDetailsPage from "./pages/AuctionDetailsPage";
import RFQCreatePage from "./pages/RFQCreatePage";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-copy">
          <p className="topbar-kicker">RFQ Auction Workspace</p>
          <h1>British Auction RFQ System</h1>
          <p className="topbar-subtitle">
            Track competitive bidding, monitor live extensions, and close with a
            clear winning quote.
          </p>
        </div>

        <nav className="topnav">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `topnav-link ${isActive ? "topnav-link-active" : ""}`
            }
          >
            Auctions
          </NavLink>
          <NavLink
            to="/create-rfq"
            className={({ isActive }) =>
              `topnav-link ${isActive ? "topnav-link-active" : ""}`
            }
          >
            Create RFQ
          </NavLink>
        </nav>
      </header>

      <main className="page-wrap">
        <Routes>
          <Route path="/" element={<AuctionListPage />} />
          <Route path="/create-rfq" element={<RFQCreatePage />} />
          <Route path="/rfqs/:id" element={<AuctionDetailsPage />} />
        </Routes>
      </main>
    </div>
  );
}

import { Link } from "react-router-dom";

const FILTERS = [
  { key: "ALL", label: "All Auctions" },
  { key: "ACTIVE", label: "Active" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "CLOSED", label: "Closed" },
  { key: "FORCE_CLOSED", label: "Force Closed" },
];

const formatDateTime = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const formatFilterLabel = (filterKey, count) => {
  if (filterKey === "ALL") {
    return `${count} total`;
  }

  return `${count} auction${count === 1 ? "" : "s"}`;
};

export default function AuctionTable({
  auctions,
  activeFilter,
  filterCounts,
  onFilterChange,
}) {
  return (
    <div className="card list-card">
      <div className="section-head">
        <div>
          <p className="section-kicker">Explore Auctions</p>
          <h2>All British Auctions</h2>
        </div>
      </div>

      <div className="filter-bar">
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            type="button"
            className={`filter-pill ${
              activeFilter === filter.key ? "filter-pill-active" : ""
            }`}
            onClick={() => onFilterChange(filter.key)}
          >
            <span>{filter.label}</span>
            <strong>{formatFilterLabel(filter.key, filterCounts[filter.key] || 0)}</strong>
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>RFQ Name</th>
              <th>Reference ID</th>
              <th>Lowest Bid</th>
              <th>Current Close</th>
              <th>Forced Close</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {auctions.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  No auctions found for this filter
                </td>
              </tr>
            ) : (
              auctions.map((rfq) => (
                <tr key={rfq._id}>
                  <td>
                    <div className="table-primary">{rfq.name}</div>
                  </td>
                  <td>{rfq.referenceId}</td>
                  <td>
                    <span className="lowest-bid-pill">
                      {rfq.currentLowestBid ?? "No bids yet"}
                    </span>
                  </td>
                  <td>{formatDateTime(rfq.currentBidCloseTime)}</td>
                  <td>{formatDateTime(rfq.forcedBidCloseTime)}</td>
                  <td>
                    <span
                      className={`status-badge status-${rfq.status.toLowerCase()}`}
                    >
                      {rfq.status}
                    </span>
                  </td>
                  <td>
                    <Link className="button-link" to={`/rfqs/${rfq._id}`}>
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

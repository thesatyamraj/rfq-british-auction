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

export default function WinnerBanner({ rfq, winner }) {
  if (!winner) return null;

  const isClosed = rfq.status === "CLOSED" || rfq.status === "FORCE_CLOSED";
  if (!isClosed) return null;

  return (
    <section className="winner-banner">
      <div className="winner-badge">Winner 🏆</div>

      <div className="winner-main">
        <div>
          <p className="winner-label">Winning Supplier</p>
          <h2>{winner.carrierName || "Unknown Carrier"}</h2>
          <p className="winner-subtext">{winner.carrierName}</p>
        </div>

        <div className="winner-price-card">
          <span>Winning Amount</span>
          <strong>{winner.totalAmount}</strong>
        </div>
      </div>

      <div className="winner-grid">
        <div className="winner-pill">
          <span>Rank</span>
          <strong>{winner.rank}</strong>
        </div>
        <div className="winner-pill">
          <span>Transit Time</span>
          <strong>{winner.transitTime}</strong>
        </div>
        <div className="winner-pill">
          <span>Quote Validity</span>
          <strong>{formatDateTime(winner.quoteValidity)}</strong>
        </div>
        <div className="winner-pill">
          <span>Auction Closed At</span>
          <strong>{formatDateTime(rfq.currentBidCloseTime)}</strong>
        </div>
      </div>
    </section>
  );
}

const formatDateOnly = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export default function BidList({ bids }) {
  return (
    <div className="card bid-list-card">
      <div className="section-head">
        <div>
          <p className="section-kicker">Competitive View</p>
          <h3>Ranked Bids</h3>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Carrier Name</th>
              <th>Total Amount</th>
              <th>Freight</th>
              <th>Origin</th>
              <th>Destination</th>
              <th>Transit Time</th>
              <th>Quote Validity</th>
            </tr>
          </thead>

          <tbody>
            {bids.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-cell">
                  No bids submitted yet
                </td>
              </tr>
            ) : (
              bids.map((bid) => (
                <tr
                  key={bid._id}
                  className={bid.rank === "L1" ? "bid-row-highlight" : ""}
                >
                  <td>
                    <span
                      className={`rank-badge ${
                        bid.rank === "L1" ? "rank-badge-top" : ""
                      }`}
                    >
                      {bid.rank}
                    </span>
                  </td>
                  <td>{bid.carrierName}</td>
                  <td>
                    <span className="lowest-bid-pill">{bid.totalAmount}</span>
                  </td>
                  <td>{bid.freightCharges}</td>
                  <td>{bid.originCharges}</td>
                  <td>{bid.destinationCharges}</td>
                  <td>{bid.transitTime}</td>
                  <td>{formatDateOnly(bid.quoteValidity)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

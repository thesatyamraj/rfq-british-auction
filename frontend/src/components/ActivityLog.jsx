const formatDateTime = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const formatMetaLabel = (key) => {
  const mapping = {
    bidId: "Bid ID",
    carrierName: "Carrier Name",
    totalAmount: "Total Amount",
    previousCloseTime: "Previous Close Time",
    updatedCloseTime: "Updated Close Time",
    oldCloseTime: "Previous Close Time",
    newCloseTime: "Updated Close Time",
    attemptedAt: "Attempted At",
  };

  return mapping[key] || key;
};

const formatMetaValue = (key, value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (
    key === "previousCloseTime" ||
    key === "updatedCloseTime" ||
    key === "oldCloseTime" ||
    key === "newCloseTime" ||
    key === "attemptedAt"
  ) {
    return formatDateTime(value);
  }

  return String(value);
};

const getEventTheme = (eventType) => {
  if (eventType === "AUCTION_EXTENDED") return "event-extended";
  if (eventType === "BID_SUBMITTED") return "event-bid";
  if (eventType === "AUCTION_CLOSED" || eventType === "FORCE_CLOSED") {
    return "event-closed";
  }

  return "event-default";
};

const getEventTitle = (eventType) => {
  if (eventType === "AUCTION_EXTENDED") return "Auction Extended";
  if (eventType === "BID_SUBMITTED") return "Bid Submitted";
  if (eventType === "AUCTION_CLOSED") return "Auction Closed";
  if (eventType === "FORCE_CLOSED") return "Force Closed";

  return eventType;
};

const getReadableReason = (eventType, reason) => {
  if (!reason) return "No reason available";

  if (eventType === "AUCTION_EXTENDED") {
    if (reason === "BID_RECEIVED") {
      return "Bid received in trigger window";
    }
    if (reason === "ANY_RANK_CHANGE") {
      return "Supplier ranking changed in trigger window";
    }
    if (reason === "L1_CHANGE") {
      return "Lowest bidder changed in trigger window";
    }
  }

  return reason;
};

export default function ActivityLog({ logs }) {
  return (
    <div className="card">
      <h3>Activity Log</h3>

      {logs.length === 0 ? (
        <p>No activity yet</p>
      ) : (
        <div className="activity-stack">
          {logs.map((log) => (
            <article
              key={log._id}
              className={`activity-card ${getEventTheme(log.eventType)}`}
            >
              <div className="activity-top">
                <div>
                  <span className="activity-chip">
                    {getEventTitle(log.eventType)}
                  </span>
                  <p className="activity-reason">
                    {getReadableReason(log.eventType, log.reason)}
                  </p>
                </div>

                <div className="activity-time">
                  {formatDateTime(log.createdAt)}
                </div>
              </div>

              {log.eventType === "AUCTION_EXTENDED" && (
                <div className="activity-reason-box">
                  <span>Reason For Extension</span>
                  <strong>
                    {getReadableReason(log.eventType, log.reason)}
                  </strong>
                </div>
              )}

              {log.meta && Object.keys(log.meta).length > 0 && (
                <div className="activity-meta-grid">
                  {Object.entries(log.meta).map(([key, value]) => (
                    <div
                      className="activity-meta-item"
                      key={`${log._id}-${key}`}
                    >
                      <span>{formatMetaLabel(key)}</span>
                      <strong>{formatMetaValue(key, value)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

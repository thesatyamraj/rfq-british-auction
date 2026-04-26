import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getRFQDetails, submitBid } from "../api/rfqApi";
import AuctionConfigCard from "../components/AuctionConfigCard";
import BidForm from "../components/BidForm";
import BidList from "../components/BidList";
import ActivityLog from "../components/ActivityLog";
import WinnerBanner from "../components/WinnerBanner";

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

const formatDateOnly = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export default function AuctionDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bidLoading, setBidLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const response = await getRFQDetails(id);
      setData(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch RFQ details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleBidSubmit = async (payload) => {
    try {
      setBidLoading(true);
      setError("");
      setMessage("");

      const adjustedPayload = {
        ...payload,
        freightCharges: Number(payload.freightCharges),
        originCharges: Number(payload.originCharges),
        destinationCharges: Number(payload.destinationCharges),
        quoteValidity: new Date(payload.quoteValidity).toISOString(),
      };

      const response = await submitBid(id, adjustedPayload);
      setMessage(response.message || "Bid submitted successfully");
      await fetchDetails();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit bid");
    } finally {
      setBidLoading(false);
    }
  };

  if (loading) return <p>Loading RFQ details...</p>;
  if (error && !data) return <p className="error-text">{error}</p>;

  const { rfq, rankedBids, activityLogs } = data;
  const winner = rankedBids?.[0] || null;
  const isClosed = rfq.status === "CLOSED" || rfq.status === "FORCE_CLOSED";
  const getStatusTone = (status) => {
    if (status === "ACTIVE") return "detail-stat-green";
    if (status === "SCHEDULED") return "detail-stat-gold";
    if (status === "FORCE_CLOSED") return "detail-stat-rose";
    return "detail-stat-blue";
  };

  return (
    <div className="page-stack">
      <section className="hero-panel hero-panel-details">
        <div>
          <p className="hero-kicker">Auction Details</p>
          <h2>{rfq.name}</h2>
          <p className="hero-text">
            Review the live ranking, extension behavior, and winning quote for
            this RFQ.
          </p>
        </div>

        <div className="status-hero-card">
          <span>Current Status</span>
          <strong>{rfq.status}</strong>
          <p>Close window: {formatDateTime(rfq.currentBidCloseTime)}</p>
        </div>
      </section>

      {message && <p className="success-text">{message}</p>}
      {error && <p className="error-text">{error}</p>}

      <div className="detail-grid">
        <article className="detail-stat-card detail-stat-blue">
          <span>Reference ID</span>
          <strong>{rfq.referenceId}</strong>
        </article>
        <article className={`detail-stat-card ${getStatusTone(rfq.status)}`}>
          <span>Status</span>
          <strong>{rfq.status}</strong>
        </article>
        <article className="detail-stat-card detail-stat-violet">
          <span>Auction Type</span>
          <strong>{rfq.auctionType}</strong>
        </article>
        <article className="detail-stat-card detail-stat-gold">
          <span>Current Close Time</span>
          <strong>{formatDateTime(rfq.currentBidCloseTime)}</strong>
        </article>
        <article className="detail-stat-card detail-stat-rose">
          <span>Forced Close Time</span>
          <strong>{formatDateTime(rfq.forcedBidCloseTime)}</strong>
        </article>
        <article className="detail-stat-card detail-stat-green">
          <span>Pickup / Service Date</span>
          <strong>{formatDateOnly(rfq.pickupServiceDate)}</strong>
        </article>
      </div>

      <WinnerBanner rfq={rfq} winner={winner} />

      <AuctionConfigCard config={rfq.auctionConfig} />

      {!isClosed && <BidForm onSubmit={handleBidSubmit} loading={bidLoading} />}

      <BidList bids={rankedBids} />

      <ActivityLog logs={activityLogs} />
    </div>
  );
}

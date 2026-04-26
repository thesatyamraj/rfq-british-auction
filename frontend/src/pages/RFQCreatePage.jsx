import { useState } from "react";
import { createRFQ } from "../api/rfqApi";
import RFQForm from "../components/RFQForm";

export default function RFQCreatePage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleCreate = async (payload) => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const adjustedPayload = {
        ...payload,
        bidStartTime: new Date(payload.bidStartTime).toISOString(),
        bidCloseTime: new Date(payload.bidCloseTime).toISOString(),
        forcedBidCloseTime: new Date(payload.forcedBidCloseTime).toISOString(),
        pickupServiceDate: new Date(payload.pickupServiceDate).toISOString(),
      };

      const response = await createRFQ(adjustedPayload);
      setMessage(response.message || "RFQ created successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create RFQ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="hero-panel hero-panel-create">
        <div>
          <p className="hero-kicker">Create Auction</p>
          <h2>Launch a new British Auction RFQ</h2>
          <p className="hero-text">
            Set the bid window, lock in the forced close, and configure exactly
            how last-minute competition should extend the auction.
          </p>
        </div>

        <div className="create-tips-grid">
          <article className="tip-card tip-card-blue">
            <span>1</span>
            <strong>Define timeline</strong>
            <p>Set bid start, regular close, and forced close in the right order.</p>
          </article>
          <article className="tip-card tip-card-gold">
            <span>2</span>
            <strong>Pick trigger logic</strong>
            <p>Decide whether any bid, rank change, or L1 change extends time.</p>
          </article>
          <article className="tip-card tip-card-rose">
            <span>3</span>
            <strong>Start bidding</strong>
            <p>Once created, suppliers can begin submitting ranked bids.</p>
          </article>
        </div>
      </section>

      {message && <p className="success-text">{message}</p>}
      {error && <p className="error-text">{error}</p>}
      <RFQForm onSubmit={handleCreate} loading={loading} />
    </div>
  );
}

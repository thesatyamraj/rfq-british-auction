import { useMemo, useState } from "react";

const getDefaultTimes = () => {
  const now = new Date();
  const start = new Date(now.getTime() + 5 * 60 * 1000);
  const close = new Date(start.getTime() + 30 * 60 * 1000);
  const forced = new Date(close.getTime() + 30 * 60 * 1000);
  const pickup = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const toDateTimeLocal = (date) => {
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16);
  };

  const toDateOnly = (date) => {
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 10);
  };

  return {
    bidStartTime: toDateTimeLocal(start),
    bidCloseTime: toDateTimeLocal(close),
    forcedBidCloseTime: toDateTimeLocal(forced),
    pickupServiceDate: toDateOnly(pickup),
  };
};

const defaultTimes = getDefaultTimes();

const initialState = {
  referenceId: "",
  name: "",
  bidStartTime: defaultTimes.bidStartTime,
  bidCloseTime: defaultTimes.bidCloseTime,
  forcedBidCloseTime: defaultTimes.forcedBidCloseTime,
  pickupServiceDate: defaultTimes.pickupServiceDate,
  triggerWindowMinutes: "10",
  extensionDurationMinutes: "5",
  extensionTriggerType: "BID_RECEIVED",
};

export default function RFQForm({ onSubmit, loading }) {
  const [form, setForm] = useState(initialState);
  const [localError, setLocalError] = useState("");

  const helperText = useMemo(() => {
    return {
      bidStartTime: "When suppliers can start placing bids",
      bidCloseTime: "Normal auction closing time",
      forcedBidCloseTime: "Hard stop. Auction cannot extend beyond this",
      pickupServiceDate: "Actual shipment/service date, not bidding time",
    };
  }, []);

  const handleChange = (event) => {
    setLocalError("");
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const start = new Date(form.bidStartTime);
    const close = new Date(form.bidCloseTime);
    const forced = new Date(form.forcedBidCloseTime);

    if (start >= close) {
      setLocalError("Bid Close Time must be later than Bid Start Time.");
      return;
    }

    if (close >= forced) {
      setLocalError("Forced Bid Close Time must be later than Bid Close Time.");
      return;
    }

    const payload = {
      ...form,
      triggerWindowMinutes: Number(form.triggerWindowMinutes),
      extensionDurationMinutes: Number(form.extensionDurationMinutes),
    };

    await onSubmit(payload);
  };

  return (
    <div className="card form-card create-rfq-card">
      <div className="section-head">
        <div>
          <p className="section-kicker">Auction Setup</p>
          <h2>Create RFQ</h2>
          <p className="form-note">
            Define the auction window, forced close boundary, and extension
            behavior before inviting bids.
          </p>
        </div>
      </div>

      {localError && <p className="error-text">{localError}</p>}

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field-group">
          <label htmlFor="referenceId">RFQ Reference ID</label>
          <input
            id="referenceId"
            name="referenceId"
            placeholder="Example: RFQ-2001"
            value={form.referenceId}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="name">RFQ Name</label>
          <input
            id="name"
            name="name"
            placeholder="Example: Freight RFQ Delhi to Mumbai"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="bidStartTime">Bid Start Time</label>
          <input
            id="bidStartTime"
            name="bidStartTime"
            type="datetime-local"
            value={form.bidStartTime}
            onChange={handleChange}
            required
          />
          <small>{helperText.bidStartTime}</small>
        </div>

        <div className="field-group">
          <label htmlFor="bidCloseTime">Bid Close Time</label>
          <input
            id="bidCloseTime"
            name="bidCloseTime"
            type="datetime-local"
            value={form.bidCloseTime}
            onChange={handleChange}
            required
          />
          <small>{helperText.bidCloseTime}</small>
        </div>

        <div className="field-group">
          <label htmlFor="forcedBidCloseTime">Forced Bid Close Time</label>
          <input
            id="forcedBidCloseTime"
            name="forcedBidCloseTime"
            type="datetime-local"
            value={form.forcedBidCloseTime}
            onChange={handleChange}
            required
          />
          <small>{helperText.forcedBidCloseTime}</small>
        </div>

        <div className="field-group">
          <label htmlFor="pickupServiceDate">Pickup / Service Date</label>
          <input
            id="pickupServiceDate"
            name="pickupServiceDate"
            type="date"
            value={form.pickupServiceDate}
            onChange={handleChange}
            required
          />
          <small>{helperText.pickupServiceDate}</small>
        </div>

        <div className="field-group">
          <label htmlFor="triggerWindowMinutes">Trigger Window (mins)</label>
          <input
            id="triggerWindowMinutes"
            name="triggerWindowMinutes"
            type="number"
            min="1"
            placeholder="Example: 10"
            value={form.triggerWindowMinutes}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="extensionDurationMinutes">
            Extension Duration (mins)
          </label>
          <input
            id="extensionDurationMinutes"
            name="extensionDurationMinutes"
            type="number"
            min="1"
            placeholder="Example: 5"
            value={form.extensionDurationMinutes}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="extensionTriggerType">Extension Trigger Type</label>
          <select
            id="extensionTriggerType"
            name="extensionTriggerType"
            value={form.extensionTriggerType}
            onChange={handleChange}
          >
            <option value="BID_RECEIVED">Bid Received</option>
            <option value="ANY_RANK_CHANGE">Any Rank Change</option>
            <option value="L1_CHANGE">Lowest Bidder Change</option>
          </select>
        </div>

        <div className="field-group field-group-button">
          <label>&nbsp;</label>
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Creating..." : "Create RFQ"}
          </button>
        </div>
      </form>
    </div>
  );
}

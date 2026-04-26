import { useState } from "react";

const initialState = {
  carrierName: "",
  freightCharges: "",
  originCharges: "",
  destinationCharges: "",
  transitTime: "",
  quoteValidity: "",
};

export default function BidForm({ onSubmit, loading }) {
  const [form, setForm] = useState(initialState);

  const handleChange = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(form);
    setForm(initialState);
  };

  return (
    <div className="card form-card bid-form-card">
      <div className="section-head">
        <div>
          <p className="section-kicker">Quote Submission</p>
          <h3>Submit a New Bid</h3>
        </div>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field-group">
          <label htmlFor="carrierName">Carrier Name</label>
          <input
            id="carrierName"
            name="carrierName"
            placeholder="Example: ABC Logistics"
            value={form.carrierName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="freightCharges">Freight Charges</label>
          <input
            id="freightCharges"
            name="freightCharges"
            type="number"
            placeholder="Enter freight charges"
            value={form.freightCharges}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="originCharges">Origin Charges</label>
          <input
            id="originCharges"
            name="originCharges"
            type="number"
            placeholder="Enter origin charges"
            value={form.originCharges}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="destinationCharges">Destination Charges</label>
          <input
            id="destinationCharges"
            name="destinationCharges"
            type="number"
            placeholder="Enter destination charges"
            value={form.destinationCharges}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="transitTime">Transit Time</label>
          <input
            id="transitTime"
            name="transitTime"
            placeholder="Example: 2 days"
            value={form.transitTime}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor="quoteValidity">Quote Validity</label>
          <input
            id="quoteValidity"
            name="quoteValidity"
            type="date"
            value={form.quoteValidity}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field-group field-group-button">
          <label>&nbsp;</label>
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Submitting..." : "Submit Bid"}
          </button>
        </div>
      </form>
    </div>
  );
}

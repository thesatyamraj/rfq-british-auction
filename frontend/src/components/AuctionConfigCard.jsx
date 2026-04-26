export default function AuctionConfigCard({ config }) {
  return (
    <div className="card config-card">
      <div className="section-head">
        <div>
          <p className="section-kicker">Configuration</p>
          <h3>Auction Rules</h3>
        </div>
      </div>

      <div className="config-grid">
        <div className="config-tile config-tile-blue">
          <span>Trigger Window</span>
          <strong>{config.triggerWindowMinutes} minutes</strong>
          <p>Bids in this final window can trigger an extension.</p>
        </div>

        <div className="config-tile config-tile-gold">
          <span>Extension Duration</span>
          <strong>{config.extensionDurationMinutes} minutes</strong>
          <p>The auction extends by this amount when a trigger is hit.</p>
        </div>

        <div className="config-tile config-tile-rose">
          <span>Trigger Type</span>
          <strong>{config.extensionTriggerType}</strong>
          <p>This controls exactly when the close time gets pushed forward.</p>
        </div>
      </div>
    </div>
  );
}

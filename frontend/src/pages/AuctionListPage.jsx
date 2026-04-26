import { useEffect, useMemo, useState } from "react";
import { getRFQs } from "../api/rfqApi";
import AuctionTable from "../components/AuctionTable";

const FILTERS = ["ALL", "ACTIVE", "SCHEDULED", "CLOSED", "FORCE_CLOSED"];

export default function AuctionListPage() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  useEffect(() => {
    const fetchRFQs = async () => {
      try {
        const data = await getRFQs();
        setAuctions(data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch RFQs");
      } finally {
        setLoading(false);
      }
    };

    fetchRFQs();
  }, []);

  const filteredAuctions = useMemo(() => {
    if (activeFilter === "ALL") {
      return auctions;
    }

    return auctions.filter((auction) => auction.status === activeFilter);
  }, [auctions, activeFilter]);

  const filterCounts = useMemo(() => {
    return FILTERS.reduce((acc, filter) => {
      if (filter === "ALL") {
        acc[filter] = auctions.length;
      } else {
        acc[filter] = auctions.filter(
          (auction) => auction.status === filter,
        ).length;
      }
      return acc;
    }, {});
  }, [auctions]);

  const summaryCards = useMemo(() => {
    return [
      {
        label: "Total Auctions",
        value: auctions.length,
        tone: "summary-card-blue",
      },
      {
        label: "Active Auctions",
        value: filterCounts.ACTIVE || 0,
        tone: "summary-card-green",
      },
      {
        label: "Scheduled",
        value: filterCounts.SCHEDULED || 0,
        tone: "summary-card-gold",
      },
      {
        label: "Closed / Force Closed",
        value: (filterCounts.CLOSED || 0) + (filterCounts.FORCE_CLOSED || 0),
        tone: "summary-card-rose",
      },
    ];
  }, [auctions.length, filterCounts]);

  if (loading) return <p>Loading auctions...</p>;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="hero-kicker">Auction Listing</p>
          <h2>Monitor every British Auction in one view</h2>
          <p className="hero-text">
            Filter auctions by status, compare close windows, and jump straight
            into ranked bid details.
          </p>
        </div>

        <div className="summary-grid">
          {summaryCards.map((card) => (
            <article key={card.label} className={`summary-card ${card.tone}`}>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </article>
          ))}
        </div>
      </section>

      <AuctionTable
        auctions={filteredAuctions}
        activeFilter={activeFilter}
        filterCounts={filterCounts}
        onFilterChange={setActiveFilter}
      />
    </div>
  );
}

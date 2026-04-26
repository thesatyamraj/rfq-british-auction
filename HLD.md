# High Level Design

## Architecture Summary

This system implements a **British Auction** (reverse auction) within an RFQ (Request for Quotation) workflow. A buyer creates an RFQ with auction timing rules, suppliers submit competitive bids, and the system dynamically ranks bids, auto-extends the auction on trigger conditions, and determines a winner upon closure.

The application follows a **client-server monolith** architecture with a React SPA frontend, a Node.js/Express REST API backend, and MongoDB Atlas as the persistence layer.

---

## Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["Frontend (React + Vite)"]
        A1["RFQ Create Page"]
        A2["Auction List Page"]
        A3["Auction Details Page"]
    end

    subgraph Server["Backend (Express.js — Serverless on Vercel)"]
        B1["RFQ Routes"]
        B2["Bid Routes"]
        C1["RFQ Controller"]
        C2["Bid Controller"]
        D1["Auction Service"]
        D2["Ranking Service"]
        D3["Status Helper"]
    end

    subgraph Database["MongoDB Atlas"]
        E1[("RFQs")]
        E2[("Bids")]
        E3[("Auction Activities")]
        E4[("Users")]
    end

    A1 -- "POST /api/rfqs" --> B1
    A2 -- "GET /api/rfqs" --> B1
    A3 -- "GET /api/rfqs/:id" --> B1
    A3 -- "POST /api/rfqs/:id/bids" --> B2

    B1 --> C1
    B2 --> C2

    C1 --> D2
    C1 --> D3
    C2 --> D1
    C2 --> D2
    C2 --> D3

    C1 --> E1
    C1 --> E2
    C1 --> E3
    C2 --> E1
    C2 --> E2
    C2 --> E3
```

---

## Request Flow — Bid Submission

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant MongoDB

    User->>Frontend: Submit bid form
    Frontend->>Backend: POST /api/rfqs/:id/bids
    Backend->>MongoDB: Fetch RFQ by ID
    Backend->>Backend: Validate auction status (ACTIVE check)
    Backend->>Backend: Calculate totalAmount
    Backend->>MongoDB: Fetch existing bids
    Backend->>Backend: Compute old ranking (L1, L2, L3...)
    Backend->>MongoDB: Save new bid
    Backend->>MongoDB: Save BID_SUBMITTED activity log
    Backend->>Backend: Compute new ranking
    Backend->>Backend: Check extension trigger condition
    alt Extension triggered
        Backend->>Backend: Calculate new close time (capped at forced close)
        Backend->>MongoDB: Update RFQ currentBidCloseTime
        Backend->>MongoDB: Save AUCTION_EXTENDED activity log
    end
    Backend-->>Frontend: 201 — Bid submitted successfully
    Frontend->>Backend: GET /api/rfqs/:id (refresh)
    Backend-->>Frontend: Updated auction data
    Frontend-->>User: Render updated bids, ranking, and logs
```

---

## Key Backend Modules

| Module | File | Responsibility |
|--------|------|----------------|
| **RFQ Controller** | `rfqController.js` | Create RFQ, list all RFQs with current lowest bid, fetch RFQ details with ranked bids and activity logs |
| **Bid Controller** | `bidController.js` | Validate auction state, submit bid, re-rank, check and apply extension triggers |
| **Auction Service** | `auctionService.js` | Trigger window detection, extension duration calculation, forced close cap enforcement |
| **Ranking Service** | `rankingService.js` | Sort bids by `totalAmount` (then `submittedAt`), assign L1/L2/L3 labels |
| **Status Helper** | `statusHelper.js` | Compute real-time auction status: `SCHEDULED` → `ACTIVE` → `CLOSED` / `FORCE_CLOSED` |

---

## Deployment Architecture

```mermaid
flowchart LR
    subgraph Vercel
        V1["Static Files (React build)"]
        V2["Serverless Function (api/index.js)"]
    end

    subgraph External
        DB[("MongoDB Atlas")]
    end

    Browser["User Browser"] --> V1
    Browser -- "/api/*" --> V2
    V2 --> DB
```

| Layer | Technology | Hosting |
|-------|-----------|---------|
| Frontend | React 19 + Vite 8 | Vercel Static |
| Backend | Express 5 (Serverless) | Vercel Functions |
| Database | MongoDB + Mongoose 9 | MongoDB Atlas |

---

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| REST API over WebSockets | Simplicity; bid submission triggers immediate recalculation, giving near-real-time behavior |
| Dynamic status computation | Status is derived from timestamps at read-time rather than stored, eliminating the need for cron jobs |
| Activity log as audit trail | Every bid submission, extension, and closure event is logged for full traceability |
| Forced close time cap | Extension logic can never push `currentBidCloseTime` beyond `forcedBidCloseTime`, guaranteeing auction finality |
| Single serverless entry point | All Express routes bundled into one `api/index.js` for Vercel, with cached MongoDB connection to minimize cold-start latency |

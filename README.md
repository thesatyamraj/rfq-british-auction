# British Auction in RFQ System

A full-stack web application that implements a **British Auction** (reverse auction) within an RFQ (Request for Quotation) workflow for freight logistics.

> **Live Demo:** [https://rfq-british-auction.vercel.app](https://rfq-british-auction.vercel.app)

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [API Endpoints](#api-endpoints)
- [Sample Payloads](#sample-payloads)
- [Auction Logic](#auction-logic)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Limitations](#limitations)

---

## Overview

In this system:
- A **buyer** creates an RFQ with auction timing and extension rules
- **Suppliers** submit bids openly with freight, origin, and destination charges
- The system **recalculates ranking** (L1, L2, L3...) after every bid
- If a bid arrives within the **trigger window**, the auction **auto-extends**
- The auction **never extends** beyond the forced bid close time

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 25.x | Runtime |
| Express | 5.2.1 | REST API framework |
| Mongoose | 9.5.0 | MongoDB ODM |
| dotenv | 17.4.2 | Environment variables |
| CORS | 2.8.6 | Cross-origin requests |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.2.5 | UI library |
| React Router DOM | 7.14.2 | Client-side routing |
| Axios | 1.15.2 | HTTP client |
| Vite | 8.0.10 | Build tool & dev server |

### Database & Hosting
| Technology | Purpose |
|-----------|---------|
| MongoDB Atlas | Cloud database |
| Vercel | Deployment (frontend static + backend serverless) |

---

## Features

- ✅ Create RFQ with full British Auction configuration
- ✅ Configure bid start, close, and forced close times
- ✅ Configure trigger window, extension duration, and trigger type
- ✅ Submit supplier bids with freight breakdown
- ✅ Auto-rank bids as L1, L2, L3...
- ✅ Auto-extend auction on trigger condition within window
- ✅ Hard cap — auction never extends beyond forced close
- ✅ Auction list page with status filters (All / Active / Scheduled / Closed / Force Closed)
- ✅ Auction details page with ranked bids, auction config, activity log, and winner banner
- ✅ Full activity audit trail (bid submissions, extensions, closures)

---

## Project Structure

```
rfq-british-auction/
├── api/
│   └── index.js                  # Vercel serverless function (Express app)
├── backend/
│   └── src/
│       ├── config/
│       │   └── db.js             # MongoDB connection
│       ├── controllers/
│       │   ├── rfqController.js  # RFQ CRUD logic
│       │   └── bidController.js  # Bid submission & extension logic
│       ├── models/
│       │   ├── RFQ.js            # RFQ schema
│       │   ├── Bid.js            # Bid schema
│       │   ├── AuctionActivity.js # Activity log schema
│       │   └── User.js           # User schema
│       ├── routes/
│       │   ├── rfqRoutes.js      # RFQ endpoints
│       │   └── bidRoutes.js      # Bid endpoints
│       ├── services/
│       │   ├── auctionService.js  # Extension trigger logic
│       │   └── rankingService.js  # Bid ranking logic
│       ├── utils/
│       │   └── statusHelper.js   # Auction status computation
│       ├── app.js                # Express app setup
│       └── server.js             # Local dev server entry
├── frontend/
│   └── src/
│       ├── api/
│       │   └── rfqApi.js         # Axios API client
│       ├── components/
│       │   ├── RFQForm.jsx       # RFQ creation form
│       │   ├── AuctionTable.jsx  # Auction list table
│       │   ├── BidForm.jsx       # Bid submission form
│       │   ├── BidList.jsx       # Ranked bids display
│       │   ├── AuctionConfigCard.jsx  # Auction config display
│       │   ├── ActivityLog.jsx   # Activity audit trail
│       │   └── WinnerBanner.jsx  # Winner announcement
│       ├── pages/
│       │   ├── RFQCreatePage.jsx
│       │   ├── AuctionListPage.jsx
│       │   └── AuctionDetailsPage.jsx
│       ├── App.jsx               # Router & layout
│       ├── main.jsx              # React entry point
│       └── styles.css            # Global styles
├── vercel.json                   # Vercel deployment config
├── package.json                  # Root dependencies (backend)
├── HLD.md                        # High Level Design document
├── SCHEMA.md                     # Database schema documentation
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js 18+
- npm
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repository

```bash
git clone https://github.com/thesatyamraj/rfq-british-auction.git
cd rfq-british-auction
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5001
MONGO_URI=your_mongodb_atlas_connection_string
```

Start the backend:

```bash
npm run dev
```

Backend runs on: **http://127.0.0.1:5001**

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## API Endpoints

### RFQ APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/rfqs` | Create a new RFQ with auction config |
| `GET` | `/api/rfqs` | List all RFQs with current lowest bid and status |
| `GET` | `/api/rfqs/:id` | Get RFQ details with ranked bids and activity logs |

### Bid API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/rfqs/:id/bids` | Submit a bid for an active auction |

---

## Sample Payloads

### Create RFQ

```json
{
  "referenceId": "RFQ-DEMO-001",
  "name": "Mumbai to Delhi Freight Auction",
  "bidStartTime": "2026-04-25T18:00:00.000Z",
  "bidCloseTime": "2026-04-25T18:30:00.000Z",
  "forcedBidCloseTime": "2026-04-25T19:00:00.000Z",
  "pickupServiceDate": "2026-04-27T00:00:00.000Z",
  "triggerWindowMinutes": 10,
  "extensionDurationMinutes": 5,
  "extensionTriggerType": "BID_RECEIVED"
}
```

### Submit Bid

```json
{
  "carrierName": "ABC Logistics",
  "freightCharges": 1000,
  "originCharges": 100,
  "destinationCharges": 150,
  "transitTime": "3 days",
  "quoteValidity": "2026-04-30T00:00:00.000Z"
}
```

---

## Auction Logic

### Core Rules

1. Auction starts at **Bid Start Time**
2. Auction normally closes at **Bid Close Time**
3. If a trigger condition occurs within the **trigger window**, the auction extends by the configured duration
4. Auction can **never extend** beyond **Forced Bid Close Time**

### Extension Trigger Types

| Trigger Type | Behavior |
|-------------|----------|
| `BID_RECEIVED` | Any bid received inside the trigger window extends the auction |
| `ANY_RANK_CHANGE` | Auction extends only if the ranking order changes |
| `L1_CHANGE` | Auction extends only if the lowest bidder (L1) changes |

### Bid Submission Flow

```
1. Client submits bid → POST /api/rfqs/:id/bids
2. Backend validates auction is ACTIVE
3. Backend calculates: totalAmount = freightCharges + originCharges + destinationCharges
4. Backend stores the bid
5. Backend recalculates bid ranking (L1, L2, L3...)
6. Backend checks if extension trigger is satisfied
7. If triggered → update currentBidCloseTime (capped at forcedBidCloseTime)
8. Backend writes activity log entries
9. Frontend refreshes and shows updated bids, ranking, and logs
```

### Auction Status Lifecycle

```
SCHEDULED → ACTIVE → CLOSED
                  ↘ FORCE_CLOSED
```

| Status | Condition |
|--------|-----------|
| `SCHEDULED` | Current time < Bid Start Time |
| `ACTIVE` | Current time ≥ Bid Start Time AND ≤ Current Bid Close Time |
| `CLOSED` | Current time > Current Bid Close Time |
| `FORCE_CLOSED` | Current time ≥ Forced Bid Close Time |

---

## Deployment

The application is deployed on **Vercel** as a single project:

- **Frontend**: Built with Vite, served as static files
- **Backend**: Express app running as a Vercel serverless function (`api/index.js`)
- **Database**: MongoDB Atlas (cloud-hosted)

### Deploy to Vercel

```bash
npm install -g vercel
vercel login
vercel                    # Preview deploy
vercel env add MONGO_URI  # Add MongoDB connection string
vercel --prod             # Production deploy
```

---

## Documentation

| Document | Description |
|----------|-------------|
| [HLD.md](./HLD.md) | High Level Design with architecture diagrams |
| [SCHEMA.md](./SCHEMA.md) | Database schema design with ER diagram |

---

## Limitations

- No authentication or authorization
- No WebSocket-based live push (uses request-response refresh)
- No file upload or RFQ attachments
- No supplier master management
- Carrier name is used as visible bidder identity (simplified)
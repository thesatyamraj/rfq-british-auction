# British Auction in RFQ System

## Overview
This project is a simplified RFQ system that supports a British Auction style bidding process.

In this system:
- A buyer-side user creates an RFQ with auction timing and extension rules
- Suppliers submit bids openly
- The system recalculates ranking after every bid
- If bidding happens inside the configured trigger window, the auction can auto-extend
- The auction never extends beyond the forced bid close time

## Tech Stack

### Backend
- Node.js
- Express `^5.2.1`
- Mongoose `^9.5.0`
- CORS `^2.8.6`
- dotenv `^17.4.2`
- nodemon `^3.1.14`

### Frontend
- React `^19.2.5`
- React DOM `^19.2.5`
- React Router DOM `^7.14.2`
- Axios `^1.15.2`
- Vite `^8.0.10`

### Database
- MongoDB Atlas

## Features
- Create RFQ with British Auction configuration
- Configure:
  - Bid Start Time
  - Bid Close Time
  - Forced Bid Close Time
  - Trigger Window
  - Extension Duration
  - Extension Trigger Type
- Submit supplier bids
- Auto-rank bids as `L1`, `L2`, `L3`, ...
- Auto-extend auction on trigger condition
- Prevent auction extension beyond forced close
- Show auction list page with status and current lowest bid
- Show auction details page with:
  - Ranked bids
  - Auction configuration
  - Activity log
  - Winner banner after closure
- Filter auction list by:
  - All
  - Active
  - Scheduled
  - Closed
  - Force Closed

## Project Structure

```text
rfq-british-auction/
  backend/
    src/
      config/
      controllers/
      models/
      routes/
      services/
      utils/
      app.js
      server.js
    .env
    package.json

  frontend/
    src/
      api/
      components/
      pages/
      App.jsx
      main.jsx
      styles.css
    package.json
    index.html

  README.md
Installation
Prerequisites
Node.js 18+ recommended
npm
MongoDB Atlas connection string
Backend Setup
cd backend
npm install
Create .env file inside backend:

PORT=5001
MONGO_URI=your_mongodb_atlas_connection_string
Run backend:

npm run dev
Backend runs on:

http://127.0.0.1:5001
Frontend Setup
cd frontend
npm install
npm run dev
Frontend runs on:

http://localhost:5173
API Endpoints
RFQ APIs
POST /api/rfqs
GET /api/rfqs
GET /api/rfqs/:id
Bid API
POST /api/rfqs/:id/bids
Sample Request Payloads
Create RFQ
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
Submit Bid
{
  "carrierName": "ABC Logistics",
  "freightCharges": 1000,
  "originCharges": 100,
  "destinationCharges": 150,
  "transitTime": "3 days",
  "quoteValidity": "2026-04-30T00:00:00.000Z"
}
Auction Logic
Core Rules
Auction starts at Bid Start Time
Auction normally closes at Bid Close Time
If trigger condition happens within the trigger window, auction extends by extension duration
Auction must never extend beyond Forced Bid Close Time
Trigger Types
BID_RECEIVED
Any bid received inside the trigger window extends the auction
ANY_RANK_CHANGE
Auction extends only if ranking order changes inside trigger window
L1_CHANGE
Auction extends only if lowest bidder changes inside trigger window
Validation Rules
Bid Start Time < Bid Close Time
Bid Close Time < Forced Bid Close Time
Trigger window must be greater than 0
Extension duration must be greater than 0
Bid Submission Flow
Client submits bid from frontend
Backend validates auction status
Backend calculates total amount:
totalAmount = freightCharges + originCharges + destinationCharges
Backend stores bid
Backend recalculates bid ranking
Backend checks whether extension trigger is satisfied
If valid, backend updates currentBidCloseTime
Backend writes activity log
Frontend refreshes and shows updated bids and logs
Real-Time Behavior
This project uses request-response refresh, not WebSockets.

Behavior is near-real-time because:

Every bid submission immediately recalculates ranking
Every qualifying bid immediately checks extension rules
Updated auction details are fetched after each bid submission
Auction Status
SCHEDULED
ACTIVE
CLOSED
FORCE_CLOSED
High Level Design
See HLD.md

Schema Design
See SCHEMA.md

Submission Notes
This implementation focuses on business logic correctness over authentication or enterprise workflow complexity
Buyer and supplier identity were simplified for assignment relevance
Carrier Name is used as the visible bidder identity in the UI
Winner is shown after auction closure based on lowest valid ranked bid
MongoDB Atlas is used for persistence
Frontend is designed for desktop and mobile responsive use
Limitations
No authentication/authorization
No WebSocket live push
No file upload or RFQ attachments
No supplier master management
Existing old seeded data may not fully match the simplified latest model if created before refactoring
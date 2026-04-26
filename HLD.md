# High Level Design

## Architecture Summary

This system uses a React frontend, Node.js + Express backend, and MongoDB database.

### Components

- React frontend
- Express REST API
- Auction logic service
- Ranking logic service
- MongoDB Atlas

## Architecture Diagram

```mermaid
flowchart TD
    A["React Frontend"] --> B["Express API Layer"]
    B --> C["RFQ Controller"]
    B --> D["Bid Controller"]
    C --> E["RFQ Model"]
    D --> F["Bid Model"]
    D --> G["Auction Activity Model"]
    D --> H["Auction Service"]
    D --> I["Ranking Service"]
    E --> J["MongoDB Atlas"]
    F --> J
    G --> J
Request Flow

MongoDB
Backend
Frontend
User
MongoDB
Backend
Frontend
User
Create RFQ / Submit Bid
HTTP Request
Read RFQ and existing bids
Validate auction state
Calculate total amount
Re-rank bids
Check extension trigger
Save bid / update RFQ / save activity log
Success
Updated response
Render updated auction state
Key Backend Modules
rfqController.js
create RFQ
list RFQs
fetch RFQ details
bidController.js
submit bid
validate auction timing
extension handling
auctionService.js
trigger window logic
extension duration logic
forced close protection
rankingService.js
bid sorting
L1/L2/L3 ranking
Design Decisions
REST API based design for simplicity
MongoDB chosen for quick schema evolution
Ranking computed dynamically on reads and bid events
Activity log used for traceability of bids and extensions
Forced close time always overrides extension logic
```

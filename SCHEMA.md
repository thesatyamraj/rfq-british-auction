# Schema Design

## Database: MongoDB Atlas

Database Name: `rfq_british_auction`

---

## Collections Overview

```mermaid
erDiagram
    RFQ ||--o{ BID : "has many"
    RFQ ||--o{ AUCTION_ACTIVITY : "generates"

    RFQ {
        ObjectId _id PK
        String referenceId UK
        String name
        String auctionType
        Date bidStartTime
        Date bidCloseTime
        Date currentBidCloseTime
        Date forcedBidCloseTime
        Date pickupServiceDate
        String status
        Object auctionConfig
        Date createdAt
        Date updatedAt
    }

    BID {
        ObjectId _id PK
        ObjectId rfqId FK
        String carrierName
        Number freightCharges
        Number originCharges
        Number destinationCharges
        Number totalAmount
        String transitTime
        Date quoteValidity
        Date submittedAt
        Date createdAt
        Date updatedAt
    }

    AUCTION_ACTIVITY {
        ObjectId _id PK
        ObjectId rfqId FK
        String eventType
        String reason
        Object meta
        Date createdAt
    }
```

---

## 1. RFQs Collection

Stores auction configuration and timing.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `referenceId` | String | ✅ | Unique human-readable identifier (e.g. `RFQ-DEMO-001`) |
| `name` | String | ✅ | Auction name (e.g. `Mumbai to Delhi Freight Auction`) |
| `auctionType` | String | — | Always `"BRITISH"` (default) |
| `bidStartTime` | Date | ✅ | When bidding opens |
| `bidCloseTime` | Date | ✅ | Original scheduled close time |
| `currentBidCloseTime` | Date | ✅ | Active close time (may be extended) |
| `forcedBidCloseTime` | Date | ✅ | Absolute maximum close time (hard cap) |
| `pickupServiceDate` | Date | ✅ | Service pickup date |
| `status` | String | — | One of: `SCHEDULED`, `ACTIVE`, `CLOSED`, `FORCE_CLOSED` |
| `auctionConfig.triggerWindowMinutes` | Number | ✅ | Minutes before close when extension triggers apply |
| `auctionConfig.extensionDurationMinutes` | Number | ✅ | Minutes to extend by when triggered |
| `auctionConfig.extensionTriggerType` | String | ✅ | One of: `BID_RECEIVED`, `ANY_RANK_CHANGE`, `L1_CHANGE` |
| `createdAt` | Date | Auto | Mongoose timestamp |
| `updatedAt` | Date | Auto | Mongoose timestamp |

### Validation Rules

- `bidStartTime` < `bidCloseTime`
- `bidCloseTime` < `forcedBidCloseTime`
- `triggerWindowMinutes` > 0
- `extensionDurationMinutes` > 0

### Status Logic (computed at read-time)

```
if (now < bidStartTime)            → SCHEDULED
if (now >= forcedBidCloseTime)     → FORCE_CLOSED
if (now > currentBidCloseTime)     → CLOSED
otherwise                          → ACTIVE
```

---

## 2. Bids Collection

Stores supplier quote submissions.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `rfqId` | ObjectId | ✅ | Reference to parent RFQ |
| `carrierName` | String | ✅ | Supplier/carrier name |
| `freightCharges` | Number | ✅ | Freight cost component |
| `originCharges` | Number | ✅ | Origin handling charges |
| `destinationCharges` | Number | ✅ | Destination handling charges |
| `totalAmount` | Number | ✅ | Computed: `freightCharges + originCharges + destinationCharges` |
| `transitTime` | String | ✅ | E.g. `"3 days"` |
| `quoteValidity` | Date | ✅ | Quote expiration date |
| `submittedAt` | Date | — | Timestamp of bid submission (default: `Date.now`) |
| `createdAt` | Date | Auto | Mongoose timestamp |
| `updatedAt` | Date | Auto | Mongoose timestamp |

### Ranking Rule

Bids are ranked dynamically (not stored):

1. **Sort** by `totalAmount` ascending (lowest first)
2. **Tiebreak** by `submittedAt` ascending (earliest first)
3. **Assign labels**: 1st = `L1`, 2nd = `L2`, 3rd = `L3`, ...

---

## 3. Auction Activities Collection

Stores audit trail for bid and extension events.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `rfqId` | ObjectId | ✅ | Reference to parent RFQ |
| `eventType` | String | ✅ | One of: `BID_SUBMITTED`, `AUCTION_EXTENDED`, `AUCTION_CLOSED`, `FORCE_CLOSED` |
| `reason` | String | — | Human-readable reason |
| `meta` | Object | — | Event-specific metadata |
| `createdAt` | Date | Auto | Mongoose timestamp |

### Event Types & Example Meta

**BID_SUBMITTED**
```json
{
  "eventType": "BID_SUBMITTED",
  "reason": "Supplier submitted a bid",
  "meta": {
    "bidId": "664f...",
    "carrierName": "ABC Logistics",
    "totalAmount": 1250
  }
}
```

**AUCTION_EXTENDED**
```json
{
  "eventType": "AUCTION_EXTENDED",
  "reason": "BID_RECEIVED",
  "meta": {
    "previousCloseTime": "2026-04-25T18:30:00.000Z",
    "updatedCloseTime": "2026-04-25T18:35:00.000Z"
  }
}
```

**AUCTION_CLOSED**
```json
{
  "eventType": "AUCTION_CLOSED",
  "reason": "Bid rejected because auction is closed",
  "meta": {
    "attemptedAt": "2026-04-25T18:31:00.000Z"
  }
}
```

---

## 4. Users Collection

Stores seeded user data (simplified — no auth).

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `name` | String | ✅ | Display name |
| `email` | String | ✅ | Unique email |
| `role` | String | ✅ | One of: `buyer`, `supplier` |
| `createdAt` | Date | Auto | Mongoose timestamp |
| `updatedAt` | Date | Auto | Mongoose timestamp |

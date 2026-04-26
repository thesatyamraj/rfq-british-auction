# Schema Design

## Collections

### 1. RFQs

Stores auction configuration and timing.

```js
{
  _id,
  referenceId: String,
  name: String,
  auctionType: "BRITISH",
  bidStartTime: Date,
  bidCloseTime: Date,
  currentBidCloseTime: Date,
  forcedBidCloseTime: Date,
  pickupServiceDate: Date,
  status: "SCHEDULED" | "ACTIVE" | "CLOSED" | "FORCE_CLOSED",
  auctionConfig: {
    triggerWindowMinutes: Number,
    extensionDurationMinutes: Number,
    extensionTriggerType: "BID_RECEIVED" | "ANY_RANK_CHANGE" | "L1_CHANGE"
  },
  createdAt,
  updatedAt
}
2. Bids
Stores supplier quote submissions.

{
  _id,
  rfqId: ObjectId,
  carrierName: String,
  freightCharges: Number,
  originCharges: Number,
  destinationCharges: Number,
  totalAmount: Number,
  transitTime: String,
  quoteValidity: Date,
  submittedAt: Date,
  createdAt,
  updatedAt
}
3. Auction Activities
Stores audit trail for bid submission and extension events.

{
  _id,
  rfqId: ObjectId,
  eventType: "BID_SUBMITTED" | "AUCTION_EXTENDED" | "AUCTION_CLOSED" | "FORCE_CLOSED",
  reason: String,
  meta: Object,
  createdAt
}
Relationships

contains
generates
RFQ
ObjectId
_id
string
referenceId
string
name
string
auctionType
date
bidStartTime
date
bidCloseTime
date
currentBidCloseTime
date
forcedBidCloseTime
date
pickupServiceDate
string
status
BID
ObjectId
_id
ObjectId
rfqId
string
carrierName
number
freightCharges
number
originCharges
number
destinationCharges
number
totalAmount
string
transitTime
date
quoteValidity
date
submittedAt
AUCTION_ACTIVITY
ObjectId
_id
ObjectId
rfqId
string
eventType
string
reason
object
meta
date
createdAt
Ranking Rule
Bids are sorted by:

lowest totalAmount
earliest submittedAt if totals are equal
Then labels are assigned:

first = L1
second = L2
third = L3
Total Amount Formula
totalAmount = freightCharges + originCharges + destinationCharges
Auction Activity Examples
Bid Submitted
{
  eventType: "BID_SUBMITTED",
  reason: "Supplier submitted a bid",
  meta: {
    bidId: "...",
    carrierName: "ABC Logistics",
    totalAmount: 1250
  }
}
Auction Extended
{
  eventType: "AUCTION_EXTENDED",
  reason: "BID_RECEIVED",
  meta: {
    previousCloseTime: "...",
    updatedCloseTime: "..."
  }
}

**Final note**
Because you simplified the project to remove buyer/supplier IDs, create fresh RFQs and fresh bids for final screenshots. Old data from earlier iterations may still reflect the previous model.

If you want, next I can give you a single `submission checklist` and `oral explanation script` for presenting this to your company/interviewer.

```

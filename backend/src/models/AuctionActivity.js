import mongoose from "mongoose";

const auctionActivitySchema = new mongoose.Schema(
  {
    rfqId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RFQ",
      required: true,
    },
    eventType: {
      type: String,
      enum: [
        "BID_SUBMITTED",
        "AUCTION_EXTENDED",
        "AUCTION_CLOSED",
        "FORCE_CLOSED",
      ],
      required: true,
    },
    reason: {
      type: String,
      trim: true,
    },
    meta: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

const AuctionActivity = mongoose.model(
  "AuctionActivity",
  auctionActivitySchema,
);

export default AuctionActivity;

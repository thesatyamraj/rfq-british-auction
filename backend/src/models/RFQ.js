import mongoose from "mongoose";

const rfqSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    auctionType: {
      type: String,
      default: "BRITISH",
    },
    bidStartTime: {
      type: Date,
      required: true,
    },
    bidCloseTime: {
      type: Date,
      required: true,
    },
    currentBidCloseTime: {
      type: Date,
      required: true,
    },
    forcedBidCloseTime: {
      type: Date,
      required: true,
    },
    pickupServiceDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["SCHEDULED", "ACTIVE", "CLOSED", "FORCE_CLOSED"],
      default: "SCHEDULED",
    },
    auctionConfig: {
      triggerWindowMinutes: {
        type: Number,
        required: true,
      },
      extensionDurationMinutes: {
        type: Number,
        required: true,
      },
      extensionTriggerType: {
        type: String,
        enum: ["BID_RECEIVED", "ANY_RANK_CHANGE", "L1_CHANGE"],
        required: true,
      },
    },
  },
  { timestamps: true },
);

const RFQ = mongoose.model("RFQ", rfqSchema);

export default RFQ;

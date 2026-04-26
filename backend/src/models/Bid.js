import mongoose from "mongoose";

const bidSchema = new mongoose.Schema(
  {
    rfqId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RFQ",
      required: true,
    },
    carrierName: {
      type: String,
      required: true,
      trim: true,
    },
    freightCharges: {
      type: Number,
      required: true,
    },
    originCharges: {
      type: Number,
      required: true,
    },
    destinationCharges: {
      type: Number,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    transitTime: {
      type: String,
      required: true,
      trim: true,
    },
    quoteValidity: {
      type: Date,
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

const Bid = mongoose.model("Bid", bidSchema);

export default Bid;

import dotenv from "dotenv";
dotenv.config({ path: "./backend/.env" });

import mongoose from "mongoose";
import express from "express";
import cors from "cors";

// --- Models (inline to avoid path issues in serverless) ---
const rfqSchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    auctionType: { type: String, default: "BRITISH" },
    bidStartTime: { type: Date, required: true },
    bidCloseTime: { type: Date, required: true },
    currentBidCloseTime: { type: Date, required: true },
    forcedBidCloseTime: { type: Date, required: true },
    pickupServiceDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["SCHEDULED", "ACTIVE", "CLOSED", "FORCE_CLOSED"],
      default: "SCHEDULED",
    },
    auctionConfig: {
      triggerWindowMinutes: { type: Number, required: true },
      extensionDurationMinutes: { type: Number, required: true },
      extensionTriggerType: {
        type: String,
        enum: ["BID_RECEIVED", "ANY_RANK_CHANGE", "L1_CHANGE"],
        required: true,
      },
    },
  },
  { timestamps: true },
);
const RFQ = mongoose.models.RFQ || mongoose.model("RFQ", rfqSchema);

const bidSchema = new mongoose.Schema(
  {
    rfqId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RFQ",
      required: true,
    },
    carrierName: { type: String, required: true, trim: true },
    freightCharges: { type: Number, required: true },
    originCharges: { type: Number, required: true },
    destinationCharges: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    transitTime: { type: String, required: true, trim: true },
    quoteValidity: { type: Date, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);
const Bid = mongoose.models.Bid || mongoose.model("Bid", bidSchema);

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
    reason: { type: String, trim: true },
    meta: { type: Object, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
const AuctionActivity =
  mongoose.models.AuctionActivity ||
  mongoose.model("AuctionActivity", auctionActivitySchema);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    role: { type: String, enum: ["buyer", "supplier"], required: true },
  },
  { timestamps: true },
);
const User = mongoose.models.User || mongoose.model("User", userSchema);

// --- Services ---
const getAuctionStatus = (rfq) => {
  const now = new Date();
  if (now < new Date(rfq.bidStartTime)) return "SCHEDULED";
  if (now >= new Date(rfq.forcedBidCloseTime)) return "FORCE_CLOSED";
  if (now > new Date(rfq.currentBidCloseTime)) return "CLOSED";
  return "ACTIVE";
};

const getRankedBids = (bids) => {
  return [...bids]
    .sort((a, b) => {
      if (a.totalAmount !== b.totalAmount)
        return a.totalAmount - b.totalAmount;
      return new Date(a.submittedAt) - new Date(b.submittedAt);
    })
    .map((bid, index) => ({
      ...bid.toObject(),
      rank: `L${index + 1}`,
    }));
};

const getSupplierOrder = (rankedBids) => {
  return rankedBids.map((bid) => String(bid.carrierName).trim().toLowerCase());
};

const isWithinTriggerWindow = (
  currentCloseTime,
  triggerWindowMinutes,
  bidTime,
) => {
  const closeTime = new Date(currentCloseTime);
  const triggerStart = new Date(
    closeTime.getTime() - triggerWindowMinutes * 60 * 1000,
  );
  return bidTime >= triggerStart && bidTime <= closeTime;
};

const getExtendedCloseTime = (
  currentCloseTime,
  forcedCloseTime,
  extensionDurationMinutes,
) => {
  const proposed = new Date(
    new Date(currentCloseTime).getTime() +
    extensionDurationMinutes * 60 * 1000,
  );
  const forced = new Date(forcedCloseTime);
  return proposed > forced ? forced : proposed;
};

const shouldExtendAuction = ({
  triggerType,
  withinTriggerWindow,
  oldLeaderSupplierId,
  newLeaderSupplierId,
  rankingChanged,
}) => {
  if (!withinTriggerWindow) return false;
  if (triggerType === "BID_RECEIVED") return true;
  if (triggerType === "ANY_RANK_CHANGE") return rankingChanged;
  if (triggerType === "L1_CHANGE") {
    return (
      String(oldLeaderSupplierId || "") !== String(newLeaderSupplierId || "")
    );
  }
  return false;
};

// --- MongoDB Connection (cached for serverless) ---
let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;
  try {
    const db = await mongoose.connect(process.env.MONGO_URI);
    isConnected = db.connections[0].readyState === 1;
    console.log("MongoDB connected (serverless)");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

// --- Express App ---
const app = express();
app.use(cors());
app.use(express.json());

// DB connection middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: "Database connection failed" });
  }
});

// Health check
app.get("/api", (req, res) => {
  res.json({ message: "RFQ British Auction API is running" });
});

// Seed users
app.post("/api/users/seed", async (req, res) => {
  try {
    const users = await User.insertMany([
      { name: "Buyer One", email: "buyer@test.com", role: "buyer" },
      { name: "Supplier One", email: "supplier1@test.com", role: "supplier" },
      { name: "Supplier Two", email: "supplier2@test.com", role: "supplier" },
    ]);
    res.status(201).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- RFQ Routes ---
app.post("/api/rfqs", async (req, res) => {
  try {
    const {
      referenceId,
      name,
      bidStartTime,
      bidCloseTime,
      forcedBidCloseTime,
      pickupServiceDate,
      triggerWindowMinutes,
      extensionDurationMinutes,
      extensionTriggerType,
    } = req.body;

    if (new Date(bidStartTime) >= new Date(bidCloseTime)) {
      return res
        .status(400)
        .json({ message: "Bid start time must be before bid close time" });
    }
    if (new Date(forcedBidCloseTime) <= new Date(bidCloseTime)) {
      return res.status(400).json({
        message: "Forced bid close time must be greater than bid close time",
      });
    }
    if (
      Number(triggerWindowMinutes) <= 0 ||
      Number(extensionDurationMinutes) <= 0
    ) {
      return res.status(400).json({
        message:
          "Trigger window and extension duration must be greater than 0",
      });
    }

    const rfq = await RFQ.create({
      referenceId,
      name,
      bidStartTime,
      bidCloseTime,
      currentBidCloseTime: bidCloseTime,
      forcedBidCloseTime,
      pickupServiceDate,
      status: "SCHEDULED",
      auctionConfig: {
        triggerWindowMinutes,
        extensionDurationMinutes,
        extensionTriggerType,
      },
    });

    res.status(201).json({ message: "RFQ created successfully", data: rfq });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/api/rfqs", async (req, res) => {
  try {
    const rfqs = await RFQ.find().sort({ createdAt: -1 });
    const result = await Promise.all(
      rfqs.map(async (rfq) => {
        const bids = await Bid.find({ rfqId: rfq._id });
        const rankedBids = getRankedBids(bids);
        const lowestBid = rankedBids[0] || null;
        const status = getAuctionStatus(rfq);
        return {
          _id: rfq._id,
          referenceId: rfq.referenceId,
          name: rfq.name,
          currentLowestBid: lowestBid ? lowestBid.totalAmount : null,
          currentLowestBidder: lowestBid ? lowestBid.carrierName : null,
          currentBidCloseTime: rfq.currentBidCloseTime,
          forcedBidCloseTime: rfq.forcedBidCloseTime,
          status,
        };
      }),
    );
    res
      .status(200)
      .json({ message: "RFQs fetched successfully", data: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/api/rfqs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const rfq = await RFQ.findById(id);
    if (!rfq) return res.status(404).json({ message: "RFQ not found" });

    const bids = await Bid.find({ rfqId: rfq._id }).sort({
      totalAmount: 1,
      submittedAt: 1,
    });
    const rankedBids = getRankedBids(bids);
    const activityLogs = await AuctionActivity.find({ rfqId: rfq._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      message: "RFQ details fetched successfully",
      data: {
        rfq: { ...rfq.toObject(), status: getAuctionStatus(rfq) },
        rankedBids,
        activityLogs,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- Bid Route ---
app.post("/api/rfqs/:id/bids", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      carrierName,
      freightCharges,
      originCharges,
      destinationCharges,
      transitTime,
      quoteValidity,
    } = req.body;

    const rfq = await RFQ.findById(id);
    if (!rfq) return res.status(404).json({ message: "RFQ not found" });

    const now = new Date();
    const status = getAuctionStatus(rfq);

    if (status === "SCHEDULED") {
      return res
        .status(400)
        .json({ message: "Auction has not started yet" });
    }
    if (status === "CLOSED") {
      await AuctionActivity.create({
        rfqId: rfq._id,
        eventType: "AUCTION_CLOSED",
        reason: "Bid rejected because auction is closed",
        meta: { attemptedAt: now },
      });
      return res.status(400).json({ message: "Auction is closed" });
    }
    if (status === "FORCE_CLOSED") {
      await AuctionActivity.create({
        rfqId: rfq._id,
        eventType: "FORCE_CLOSED",
        reason: "Bid rejected because forced close time has passed",
        meta: { attemptedAt: now },
      });
      return res.status(400).json({ message: "Auction is force closed" });
    }

    const totalAmount =
      Number(freightCharges) +
      Number(originCharges) +
      Number(destinationCharges);

    const existingBids = await Bid.find({ rfqId: rfq._id }).sort({
      totalAmount: 1,
      submittedAt: 1,
    });

    const oldRankedBids = getRankedBids(existingBids);
    const oldLeaderSupplierId = oldRankedBids[0]?.carrierName || null;
    const oldOrder = getSupplierOrder(oldRankedBids);

    const bid = await Bid.create({
      rfqId: rfq._id,
      carrierName,
      freightCharges,
      originCharges,
      destinationCharges,
      totalAmount,
      transitTime,
      quoteValidity,
      submittedAt: now,
    });

    await AuctionActivity.create({
      rfqId: rfq._id,
      eventType: "BID_SUBMITTED",
      reason: "Supplier submitted a bid",
      meta: { bidId: bid._id, carrierName, totalAmount },
    });

    const updatedBids = await Bid.find({ rfqId: rfq._id }).sort({
      totalAmount: 1,
      submittedAt: 1,
    });

    const newRankedBids = getRankedBids(updatedBids);
    const newLeaderSupplierId = newRankedBids[0]?.carrierName || null;
    const newOrder = getSupplierOrder(newRankedBids);

    const rankingChanged =
      JSON.stringify(oldOrder) !== JSON.stringify(newOrder);

    const withinTriggerWindow = isWithinTriggerWindow(
      rfq.currentBidCloseTime,
      rfq.auctionConfig.triggerWindowMinutes,
      now,
    );

    const extendAuction = shouldExtendAuction({
      triggerType: rfq.auctionConfig.extensionTriggerType,
      withinTriggerWindow,
      oldLeaderSupplierId,
      newLeaderSupplierId,
      rankingChanged,
    });

    if (
      extendAuction &&
      new Date(rfq.currentBidCloseTime) < new Date(rfq.forcedBidCloseTime)
    ) {
      const previousCloseTime = rfq.currentBidCloseTime;
      const updatedCloseTime = getExtendedCloseTime(
        rfq.currentBidCloseTime,
        rfq.forcedBidCloseTime,
        rfq.auctionConfig.extensionDurationMinutes,
      );

      if (
        updatedCloseTime.getTime() !== new Date(previousCloseTime).getTime()
      ) {
        rfq.currentBidCloseTime = updatedCloseTime;
        await rfq.save();

        await AuctionActivity.create({
          rfqId: rfq._id,
          eventType: "AUCTION_EXTENDED",
          reason: rfq.auctionConfig.extensionTriggerType,
          meta: { previousCloseTime, updatedCloseTime },
        });
      }
    }

    res.status(201).json({ message: "Bid submitted successfully", data: bid });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default app;

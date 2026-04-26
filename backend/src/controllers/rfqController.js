import RFQ from "../models/RFQ.js";
import Bid from "../models/Bid.js";
import AuctionActivity from "../models/AuctionActivity.js";
import { getRankedBids } from "../services/rankingService.js";
import { getAuctionStatus } from "../utils/statusHelper.js";

export const createRFQ = async (req, res) => {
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
        message: "Trigger window and extension duration must be greater than 0",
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

    res.status(201).json({
      message: "RFQ created successfully",
      data: rfq,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllRFQs = async (req, res) => {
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

    res.status(200).json({
      message: "RFQs fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRFQDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const rfq = await RFQ.findById(id);
    if (!rfq) {
      return res.status(404).json({ message: "RFQ not found" });
    }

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
        rfq: {
          ...rfq.toObject(),
          status: getAuctionStatus(rfq),
        },
        rankedBids,
        activityLogs,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

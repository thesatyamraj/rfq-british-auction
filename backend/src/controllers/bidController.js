import RFQ from "../models/RFQ.js";
import Bid from "../models/Bid.js";
import AuctionActivity from "../models/AuctionActivity.js";
import { getRankedBids, getSupplierOrder } from "../services/rankingService.js";
import {
  isWithinTriggerWindow,
  getExtendedCloseTime,
  shouldExtendAuction,
} from "../services/auctionService.js";
import { getAuctionStatus } from "../utils/statusHelper.js";

export const submitBid = async (req, res) => {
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
    if (!rfq) {
      return res.status(404).json({ message: "RFQ not found" });
    }

    const now = new Date();
    const status = getAuctionStatus(rfq);

    if (status === "SCHEDULED") {
      return res.status(400).json({ message: "Auction has not started yet" });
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
      meta: {
        bidId: bid._id,
        carrierName,
        totalAmount,
      },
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
          meta: {
            previousCloseTime,
            updatedCloseTime,
          },
        });
      }
    }

    res.status(201).json({
      message: "Bid submitted successfully",
      data: bid,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

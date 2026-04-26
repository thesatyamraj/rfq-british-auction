export const getAuctionStatus = (rfq) => {
  const now = new Date();

  if (now < new Date(rfq.bidStartTime)) {
    return "SCHEDULED";
  }

  if (now >= new Date(rfq.forcedBidCloseTime)) {
    return "FORCE_CLOSED";
  }

  if (now > new Date(rfq.currentBidCloseTime)) {
    return "CLOSED";
  }

  return "ACTIVE";
};

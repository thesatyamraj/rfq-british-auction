export const getRankedBids = (bids) => {
  return [...bids]
    .sort((a, b) => {
      if (a.totalAmount !== b.totalAmount) {
        return a.totalAmount - b.totalAmount;
      }
      return new Date(a.submittedAt) - new Date(b.submittedAt);
    })
    .map((bid, index) => ({
      ...bid.toObject(),
      rank: `L${index + 1}`,
    }));
};

export const getSupplierOrder = (rankedBids) => {
  return rankedBids.map((bid) => String(bid.carrierName).trim().toLowerCase());
};

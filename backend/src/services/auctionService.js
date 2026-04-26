export const isWithinTriggerWindow = (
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

export const getExtendedCloseTime = (
  currentCloseTime,
  forcedCloseTime,
  extensionDurationMinutes,
) => {
  const proposed = new Date(
    new Date(currentCloseTime).getTime() + extensionDurationMinutes * 60 * 1000,
  );

  const forced = new Date(forcedCloseTime);

  return proposed > forced ? forced : proposed;
};

export const shouldExtendAuction = ({
  triggerType,
  withinTriggerWindow,
  oldLeaderSupplierId,
  newLeaderSupplierId,
  rankingChanged,
}) => {
  if (!withinTriggerWindow) {
    return false;
  }

  if (triggerType === "BID_RECEIVED") {
    return true;
  }

  if (triggerType === "ANY_RANK_CHANGE") {
    return rankingChanged;
  }

  if (triggerType === "L1_CHANGE") {
    return (
      String(oldLeaderSupplierId || "") !== String(newLeaderSupplierId || "")
    );
  }

  return false;
};

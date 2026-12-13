export const WITHDRAWAL_COLLECTION = "withdrawalRequests";

export const MIN_WITHDRAWAL_AMOUNT = 1;
export const WALLET_CURRENCY = "INR" as const;

export const REQUEST_STATUSES = ["pending", "processing"] as const;
export const HISTORY_STATUSES = ["completed", "rejected", "cancelled"] as const;
export const RESERVING_STATUSES = ["pending", "processing", "completed"] as const;

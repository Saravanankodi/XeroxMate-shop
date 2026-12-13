export type WithdrawalStatus =
  | "pending"
  | "processing"
  | "completed"
  | "rejected"
  | "cancelled";

export type WithdrawalTabId = "request" | "history";

export interface WithdrawalDestinationSnapshot {
  accountHolder: string;
  bankName: string;
  branch: string;
  ifsc: string;
  accountNumberMasked: string;
  accountNumberLast4: string;
}

export interface WithdrawalRecord {
  id: string;
  shopId: string;
  reference: string;
  amount: number;
  currency: "INR";
  status: WithdrawalStatus;
  destinationAccountId: string;
  destination: WithdrawalDestinationSnapshot;
  note: string | null;
  failureReason: string | null;
  requestedAt: number;
  processedAt: number | null;
  cancelledAt: number | null;
}

export interface WalletPayoutAccount {
  id: string;
  accountHolder: string;
  bankName: string;
  branch: string;
  ifsc: string;
  accountNumberMasked: string;
  accountNumberLast4: string;
  isPrimary: boolean;
}

export interface WalletOverview {
  totalEarned: number;
  pendingAmount: number;
  availableBalance: number;
  ordersCredited: number;
  pendingCount: number;
  last7DaysEarnings: number;
  last7DaysOrders: number;
  averageOrderValue: number;
  minWithdrawal: number;
  currency: "INR";
  payoutAccount: WalletPayoutAccount | null;
}

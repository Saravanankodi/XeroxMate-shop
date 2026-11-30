export type WithdrawalKind = "request" | "history";

export type WithdrawalStatusTone =
  | "pending"
  | "processing"
  | "completed"
  | "rejected"
  | "cancelled";

export interface WithdrawalRecord {
  id: string;
  kind: WithdrawalKind;
  title: string;
  reference: string;
  amount: string;
  status: string;
  statusTone: WithdrawalStatusTone;
  destination: string;
  account: string;
  requestedAt: string;
  note?: string;
}

export type LedgerTabId =
  | "request"
  | "history";

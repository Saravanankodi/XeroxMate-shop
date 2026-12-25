export type OrderStatus =
  | "New"
  | "In Progress"
  | "Ready for Pickup"
  | "Completed"
  | "Rejected";

export type PaymentMethod = "cash" | "upi" | "card";

export interface OrderTab {
  id: OrderStatus;
  label: string;
  count: number;
}

export interface OrderDocument {
  id: string;
  fileName: string;
  fileKey?: string;
  kind: string;
  sheets: number;
  pages: number;
  size: string;
  specs: string[];
  unitPrice: number;
  lineTotal: number;
}

export interface QueueOrder {
  id: string;
  orderCode?: string;
  status: OrderStatus;
  placedAgo: string;
  mode: string;
  customer: string;
  customerName: string;
  paidAmount?: number;
  balanceDue?: number;
  phone: string;
  amount: number;
  unpaid?: boolean;
  documentCount?: number;
  createdAt?: number;
  document?: OrderDocument;
}

export interface PrintSpec {
  label: string;
  value: string;
  hint?: string;
}

export interface OrderDocumentDetail {
  document: OrderDocument;
  specs: PrintSpec[];
}

export interface WorkflowStage {
  title: string;
  time: string;
  state: "done" | "current" | "pending";
}

export interface FulfillmentStep {
  label: string;
  done: boolean;
  time?: string;
}

export interface BillingLine {
  label: string;
  amount: number;
}

export interface OrderBilling {
  lines: BillingLine[];
  total: number;
  balanceDue: number;
  margin?: number;
  marginBreakdown?: string;
  paidInCash: boolean;
}

export interface CustomerProfile {
  name: string;
  initials: string;
  phone: string;
  address: string;
  passcode: string;
  ordersCompleted?: number;
  pickupRate?: string;
}

export interface OrderDetails {
  id: string;
  orderCode?: string;
  rawStatus?: string;
  paidLabel: string;
  statusLabel: OrderStatus;
  placedAt: string;
  placedAgo: string;
  fastTrack?: boolean;
  documentCount?: number;
  document?: OrderDocument;
  documents: OrderDocumentDetail[];
  specs: PrintSpec[];
  workflow: WorkflowStage[];
  actions: FulfillmentStep[];
  billing: OrderBilling;
  customer: CustomerProfile;
  bin?: string;
}

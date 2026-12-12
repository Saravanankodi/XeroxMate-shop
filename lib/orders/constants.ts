import type { OrderTab } from "@/types/orders";

export const ORDER_TABS: OrderTab[] = [
  { id: "New", label: "New", count: 0 },
  { id: "In Progress", label: "In Progress", count: 0 },
  { id: "Ready for Pickup", label: "Ready for Pickup", count: 0 },
  { id: "Completed", label: "Completed", count: 0 },
  { id: "Rejected", label: "Rejected", count: 0 },
];

export const FULFILLMENT_LABELS = [
  "Order Accepted",
  "Printing",
  "Finished",
  "Ready For Pickup",
  "Completed",
];

export const WORKFLOW_STAGES = [
  "Order Accepted",
  "Printing",
  "Finished",
  "Ready For Pickup",
  "Completed",
];

import type { OrderStatus } from "@/types/orders";

export const UI_STATUSES: OrderStatus[] = [
  "New",
  "In Progress",
  "Ready for Pickup",
  "Completed",
  "Rejected",
];

const STATUS_MAP: Record<string, OrderStatus> = {
  pending_payment: "New",
  awaiting_acceptance: "New",
  placed: "New",
  accepted: "In Progress",
  confirmed: "In Progress",
  processing: "In Progress",
  printing: "In Progress",
  in_progress: "In Progress",
  ready: "Ready for Pickup",
  ready_for_pickup: "Ready for Pickup",
  completed: "Completed",
  handed_over: "Completed",
  delivered: "Completed",
  rejected: "Rejected",
  cancelled: "Rejected",
  canceled: "Rejected",
};

export function toOrderStatus(raw: unknown): OrderStatus {
  if (typeof raw !== "string") {
    return "New";
  }

  return STATUS_MAP[raw.toLowerCase()] ?? "New";
}

export function statusToStep(status: OrderStatus): number {
  switch (status) {
    case "In Progress":
      return 1;
    case "Ready for Pickup":
      return 3;
    case "Completed":
      return 5;
    case "Rejected":
    case "New":
    default:
      return 0;
  }
}

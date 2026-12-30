export type NotificationType =
  | "new_order"
  | "order_update"
  | "withdrawal_requested"
  | "withdrawal_cancelled"
  | "withdrawal_status"
  | "system";

export type PushPlatform = "web" | "android";

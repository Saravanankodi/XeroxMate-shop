import type { NotificationType } from "./notifications";

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  orderId?: string;
  withdrawalId?: string;
  href?: string;
  createdAt: number;
}

export interface NotificationsResponse {
  notifications: NotificationItem[];
  unreadCount: number;
}

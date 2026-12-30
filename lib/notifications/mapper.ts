import type { FirestoreNotification } from "@/types/notification-firestore";
import type { NotificationItem } from "@/types/notifications-ui";
import { toMillis, formatRelative } from "@/lib/orders/mapper";

export function mapNotification(id: string, raw: FirestoreNotification): NotificationItem {
  return {
    id,
    type: raw.type,
    title: raw.title ?? "",
    body: raw.body ?? "",
    read: Boolean(raw.read),
    orderId: raw.orderId ?? undefined,
    withdrawalId: raw.withdrawalId ?? undefined,
    href: raw.href ?? undefined,
    createdAt: toMillis(raw.createdAt as never),
  };
}

export function formatNotificationTime(ms: number): string {
  return formatRelative(ms);
}

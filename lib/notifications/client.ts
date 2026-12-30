import type { NotificationItem } from "@/types/notifications-ui";
import type { PushPlatform } from "@/types/notifications";

async function parseError(response: Response, fallback: string): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  return data.error ?? fallback;
}

export async function fetchNotifications(): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
  const response = await fetch("/api/notifications", { cache: "no-store" });
  if (!response.ok) throw new Error(await parseError(response, "Could not load notifications."));
  return (await response.json()) as { notifications: NotificationItem[]; unreadCount: number };
}

export async function markNotificationRead(id: string): Promise<void> {
  const response = await fetch(`/api/notifications/${encodeURIComponent(id)}`, { method: "PATCH" });
  if (!response.ok) throw new Error(await parseError(response, "Could not update notification."));
}

export async function markAllNotificationsRead(): Promise<void> {
  const response = await fetch("/api/notifications", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "mark_all_read" }),
  });
  if (!response.ok) throw new Error(await parseError(response, "Could not update notifications."));
}

export async function registerPushToken(token: string, platform: PushPlatform): Promise<void> {
  const response = await fetch("/api/notifications/push-token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, platform }),
  });
  if (!response.ok) throw new Error(await parseError(response, "Could not save push token."));
}

export async function unregisterPushToken(token: string): Promise<void> {
  const response = await fetch("/api/notifications/push-token", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  if (!response.ok) throw new Error(await parseError(response, "Could not remove push token."));
}

export async function createOrderNotification(input: {
  type: "new_order";
  orderId: string;
  orderCode?: string;
  title: string;
  body: string;
  dedupeKey: string;
}): Promise<void> {
  await fetch("/api/notifications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  }).catch(() => undefined);
}

export type { NotificationItem };

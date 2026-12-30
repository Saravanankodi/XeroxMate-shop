import "server-only";

import type { NotificationsResponse } from "@/types/notifications-ui";
import type { NotificationType, PushPlatform } from "@/types/notifications";

import { mapNotification } from "./mapper";
import {
  createNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  removePushToken,
  upsertPushToken,
  type CreateNotificationInput,
} from "./repository";
import { sendPushToShop } from "./push";

export async function getNotifications(uid: string): Promise<NotificationsResponse> {
  const items = await fetchNotifications(uid, 50);
  const notifications = items.map((n) => mapNotification(n.id, n.data));
  const unreadCount = notifications.filter((n) => !n.read).length;
  return { notifications, unreadCount };
}

export async function markRead(uid: string, id: string): Promise<void> {
  await markNotificationRead(uid, id);
}

export async function markAllRead(uid: string): Promise<void> {
  await markAllNotificationsRead(uid);
}

export async function emitShopNotification(uid: string, input: CreateNotificationInput): Promise<string> {
  const id = await createNotification(uid, input);
  // best-effort push; never fail the main action
  void sendPushToShop(uid, {
    title: input.title,
    body: input.body,
    href: input.href ?? "/notifications",
    type: input.type,
    notificationId: id,
  }).catch((err) => {
    console.error("Push send failed", err);
  });
  return id;
}

export async function registerPushToken(
  uid: string,
  token: string,
  platform: PushPlatform,
  userAgent?: string
): Promise<void> {
  await upsertPushToken(uid, token, platform, userAgent);
}

export async function unregisterPushToken(uid: string, token: string): Promise<void> {
  await removePushToken(uid, token);
}

export function buildOrderNotification(args: {
  type: NotificationType;
  orderId: string;
  orderCode?: string;
  title: string;
  body: string;
}): CreateNotificationInput {
  return {
    type: args.type,
    title: args.title,
    body: args.body,
    orderId: args.orderId,
    href: `/orders/${encodeURIComponent(args.orderId)}`,
    dedupeKey: `${args.type}:${args.orderId}`,
  };
}

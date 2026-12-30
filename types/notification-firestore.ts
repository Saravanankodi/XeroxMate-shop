import type { TimestampLike } from "./order-firestore";
import type { NotificationType, PushPlatform } from "./notifications";

export interface FirestoreNotification {
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  orderId?: string | null;
  withdrawalId?: string | null;
  href?: string | null;
  dedupeKey?: string | null;
  createdAt: TimestampLike;
  readAt?: TimestampLike | null;
}

export interface FirestorePushToken {
  token: string;
  platform: PushPlatform;
  enabled: boolean;
  userAgent?: string | null;
  createdAt: TimestampLike;
  updatedAt?: TimestampLike;
  lastSeenAt?: TimestampLike;
  lastError?: string | null;
}

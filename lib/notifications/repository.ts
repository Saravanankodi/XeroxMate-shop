import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { getNotificationDocument, getNotificationsCollection, getPushTokenDocument, getPushTokensCollection } from "@/lib/firebase/firestore";
import type { FirestoreNotification, FirestorePushToken } from "@/types/notification-firestore";
import type { NotificationType, PushPlatform } from "@/types/notifications";

export type RawNotification = { id: string; data: FirestoreNotification };
export type RawPushToken = { id: string; data: FirestorePushToken };

export async function fetchNotifications(uid: string, limit = 50): Promise<RawNotification[]> {
  const snapshot = await getNotificationsCollection(uid)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => ({ id: doc.id, data: doc.data() as FirestoreNotification }));
}

export async function countUnreadNotifications(uid: string): Promise<number> {
  const snapshot = await getNotificationsCollection(uid).where("read", "==", false).get();
  return snapshot.size;
}

export interface CreateNotificationInput {
  type: NotificationType;
  title: string;
  body: string;
  orderId?: string;
  withdrawalId?: string;
  href?: string;
  dedupeKey?: string;
}

export async function createNotification(uid: string, input: CreateNotificationInput): Promise<string> {
  const col = getNotificationsCollection(uid);
  const ref = input.dedupeKey ? col.doc(input.dedupeKey) : col.doc();
  const payload: Record<string, unknown> = {
    type: input.type,
    title: input.title,
    body: input.body,
    read: false,
    orderId: input.orderId ?? null,
    withdrawalId: input.withdrawalId ?? null,
    href: input.href ?? null,
    dedupeKey: input.dedupeKey ?? null,
    createdAt: FieldValue.serverTimestamp(),
    readAt: null,
  };

  if (input.dedupeKey) {
    const existing = await ref.get();
    if (existing.exists) return ref.id;
    await ref.set(payload);
  } else {
    await ref.set(payload);
  }

  return ref.id;
}

export async function markNotificationRead(uid: string, id: string): Promise<void> {
  const ref = getNotificationDocument(uid, id);
  const snap = await ref.get();
  if (!snap.exists) throw new Error("Notification not found.");
  await ref.update({ read: true, readAt: FieldValue.serverTimestamp() });
}

export async function markAllNotificationsRead(uid: string): Promise<void> {
  const snapshot = await getNotificationsCollection(uid).where("read", "==", false).get();
  if (snapshot.empty) return;
  const batch = getNotificationsCollection(uid).firestore.batch();
  for (const doc of snapshot.docs) {
    batch.update(doc.ref, { read: true, readAt: FieldValue.serverTimestamp() });
  }
  await batch.commit();
}

export async function upsertPushToken(
  uid: string,
  token: string,
  platform: PushPlatform,
  userAgent?: string
): Promise<void> {
  const id = Buffer.from(token).toString("base64url").slice(0, 150);
  const ref = getPushTokenDocument(uid, id);
  const snap = await ref.get();
  const base = {
    token,
    platform,
    enabled: true,
    userAgent: userAgent ?? null,
    updatedAt: FieldValue.serverTimestamp(),
    lastSeenAt: FieldValue.serverTimestamp(),
    lastError: null,
  } as Record<string, unknown>;

  if (snap.exists) {
    await ref.update(base);
  } else {
    await ref.set({ ...base, createdAt: FieldValue.serverTimestamp() });
  }
}

export async function removePushToken(uid: string, token: string): Promise<void> {
  const id = Buffer.from(token).toString("base64url").slice(0, 150);
  const ref = getPushTokenDocument(uid, id);
  const snap = await ref.get();
  if (snap.exists) await ref.delete();
}

export async function fetchEnabledPushTokens(uid: string): Promise<RawPushToken[]> {
  const snapshot = await getPushTokensCollection(uid).where("enabled", "==", true).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, data: doc.data() as FirestorePushToken }));
}

export async function disablePushToken(uid: string, tokenId: string, error: string): Promise<void> {
  await getPushTokenDocument(uid, tokenId).update({
    enabled: false,
    lastError: error,
    updatedAt: FieldValue.serverTimestamp(),
  });
}

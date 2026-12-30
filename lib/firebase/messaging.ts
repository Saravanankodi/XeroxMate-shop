import { getMessaging, getToken, isSupported, onMessage, type Messaging } from "firebase/messaging";

import { getFirebaseApp, isFirebaseConfigured } from "@/lib/firebase/client";

let messagingInstance: Messaging | null | undefined;

async function getMessagingInstance(): Promise<Messaging | null> {
  if (messagingInstance !== undefined) return messagingInstance;
  if (!isFirebaseConfigured()) {
    messagingInstance = null;
    return null;
  }
  const supported = await isSupported().catch(() => false);
  if (!supported) {
    messagingInstance = null;
    return null;
  }
  messagingInstance = getMessaging(getFirebaseApp());
  return messagingInstance;
}

export function getPushPermissionState(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function enablePushNotifications(): Promise<string | null> {
  const messaging = await getMessagingInstance();
  if (!messaging || typeof window === "undefined" || !("Notification" in window)) return null;

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return null;

  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  const token = await getToken(messaging, {
    vapidKey: vapidKey || undefined,
    serviceWorkerRegistration: registration,
  });

  return token || null;
}

export async function listenForegroundMessages(onPayload: (payload: { title?: string; body?: string; href?: string }) => void): Promise<() => void> {
  const messaging = await getMessagingInstance();
  if (!messaging) return () => undefined;

  return onMessage(messaging, (payload) => {
    const data = payload.data ?? {};
    onPayload({
      title: payload.notification?.title ?? (data.title as string | undefined),
      body: payload.notification?.body ?? (data.body as string | undefined),
      href: (data.href as string | undefined) ?? "/notifications",
    });
  });
}

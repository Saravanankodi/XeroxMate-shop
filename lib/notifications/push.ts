import "server-only";

import { getMessaging } from "firebase-admin/messaging";

import { getFirebaseAdminApp } from "@/lib/firebase/admin";
import { disablePushToken, fetchEnabledPushTokens } from "./repository";

export interface PushPayload {
  title: string;
  body: string;
  href: string;
  type: string;
  notificationId: string;
}

export async function sendPushToShop(uid: string, payload: PushPayload): Promise<void> {
  const tokens = await fetchEnabledPushTokens(uid);
  if (tokens.length === 0) return;

  const app = getFirebaseAdminApp();
  const messaging = getMessaging(app);
  const tokenValues = tokens.map((t) => t.data.token).filter(Boolean);
  if (tokenValues.length === 0) return;

  const res = await messaging.sendEachForMulticast({
    tokens: tokenValues,
    notification: { title: payload.title, body: payload.body },
    data: {
      href: payload.href,
      type: payload.type,
      notificationId: payload.notificationId,
      title: payload.title,
      body: payload.body,
    },
    webpush: {
      fcmOptions: { link: payload.href },
      notification: {
        title: payload.title,
        body: payload.body,
        icon: "/icons/icon-192.png",
      },
    },
  });

  await Promise.all(
    res.responses.map(async (r, i) => {
      if (r.success) return;
      const code = r.error?.code ?? "";
      if (
        code.includes("registration-token-not-registered") ||
        code.includes("invalid-registration-token")
      ) {
        await disablePushToken(uid, tokens[i].id, code).catch(() => undefined);
      }
    })
  );
}

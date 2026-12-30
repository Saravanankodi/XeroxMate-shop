import { connection } from "next/server";

import { verifySession } from "@/lib/firebase/session";
import { getNotifications } from "@/lib/notifications/service";

import NotificationsPageClient from "@/components/notifications/NotificationsPageClient";

export const instant = false;

export default async function NotificationsPage() {
  await connection();
  const user = await verifySession();
  const data = await getNotifications(user.uid).catch(() => ({ notifications: [], unreadCount: 0 }));

  return <NotificationsPageClient uid={user.uid} initialNotifications={data.notifications} />;
}

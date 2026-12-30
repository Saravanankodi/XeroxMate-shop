import { connection } from "next/server";

import AppShell from "@/components/layout/AppShell";
import { verifySession } from "@/lib/firebase/session";
import { getNotifications } from "@/lib/notifications/service";

export const instant = false;

export default async function DashboardGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const user = await verifySession();
  const { notifications } = await getNotifications(user.uid).catch(() => ({ notifications: [] }));

  return <AppShell uid={user.uid} initialNotifications={notifications}>{children}</AppShell>;
}

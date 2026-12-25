
import { connection } from "next/server";

import DashboardContent from "@/components/dashboard/DashboardContent";
import { verifySession } from "@/lib/firebase/session";
import { getShopOrders } from "@/lib/orders/service";

export const instant = false;

export default async function DashboardPage() {
  await connection();

  const user = await verifySession();
  const { orders } = await getShopOrders(user.uid);

  return (
    <DashboardContent
      uid={user.uid}
      initialOrders={orders}
    />
  );
}

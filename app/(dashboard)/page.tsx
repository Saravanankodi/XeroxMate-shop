
import { connection } from "next/server";

import { verifySession } from "@/lib/firebase/session";
import { getShopOrders } from "@/lib/orders/service";
import DashboardContent from "@/components/dashboard/DashboardContent";

export const instant = false;

export default async function Home() {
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

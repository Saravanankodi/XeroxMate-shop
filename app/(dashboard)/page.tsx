import { connection } from "next/server";

import { verifySession } from "@/lib/firebase/session";
import {
  getShopShift,
} from "@/lib/shop/server";
import { getShopOrders } from "@/lib/orders/service";

import DashboardContent from "@/components/dashboard/DashboardContent";

export const instant = false;

export default async function Home() {
  await connection();

  const user = await verifySession();

  const [{ orders }, initialShift] = await Promise.all([
    getShopOrders(user.uid),
    getShopShift(user.uid),
  ]);

  return (
    <DashboardContent
      uid={user.uid}
      initialOrders={orders}
      initialShift={initialShift}
    />
  );
}
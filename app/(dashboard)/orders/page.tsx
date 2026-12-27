
export const instant = false;

import { connection } from "next/server";

import { verifySession } from "@/lib/firebase/session";
import { getShopOrders } from "@/lib/orders/service";
import OrdersQueue from "@/components/orders/OrdersQueue";

export default async function OrdersPage() {
  await connection();

  const user = await verifySession();
  const { orders } = await getShopOrders(user.uid);

  return (
    <OrdersQueue
      uid={user.uid}
      initialOrders={orders}
    />
  );
}
 
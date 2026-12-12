import type { OrderStatus, OrderTab, QueueOrder } from "@/types/orders";

import { ORDER_TABS } from "./constants";

export function buildOrderTabs(orders: QueueOrder[]): OrderTab[] {
  const counts = new Map<OrderStatus, number>();

  for (const order of orders) {
    counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
  }

  return ORDER_TABS.map((tab) => ({
    ...tab,
    count: counts.get(tab.id) ?? 0,
  }));
}

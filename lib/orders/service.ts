import "server-only";

import type { OrderDetails, OrderStatus, OrderTab, QueueOrder } from "@/types/orders";

import { mapOrderDetails, mapOrderListItem } from "./mapper";
import {
  fetchOrder,
  fetchOrderDocuments,
  fetchShopOrders,
} from "./repository";
import { buildOrderTabs } from "./tabs";

export interface OrderFilters {
  status?: OrderStatus;
  search?: string;
  unpaidOnly?: boolean;
}

export interface ShopOrdersResult {
  orders: QueueOrder[];
  tabs: OrderTab[];
}

function matchesFilters(order: QueueOrder, filters: OrderFilters): boolean {
  if (filters.status && order.status !== filters.status) {
    return false;
  }

  if (filters.unpaidOnly && !order.unpaid) {
    return false;
  }

  const query = filters.search?.trim().toLowerCase();

  if (!query) {
    return true;
  }

  return [order.orderCode ?? order.id, order.customerName, order.phone].some(
    (value) => value.toLowerCase().includes(query)
  );
}

export async function getShopOrders(
  uid: string,
  filters: OrderFilters = {}
): Promise<ShopOrdersResult> {
  const raw = await fetchShopOrders(uid);

  const all = raw
    .map((entry) => mapOrderListItem(entry.id, entry.data))
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

  return {
    orders: all.filter((order) => matchesFilters(order, filters)),
    tabs: buildOrderTabs(all),
  };
}

export async function getShopOrder(
  uid: string,
  id: string
): Promise<OrderDetails | null> {
  const raw = await fetchOrder(id);

  if (!raw || raw.data.shopId !== uid) {
    return null;
  }

  const documents = await fetchOrderDocuments(id);

  return mapOrderDetails(id, raw.data, documents);
}

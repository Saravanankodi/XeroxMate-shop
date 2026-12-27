import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import type {
  OrderDetails,
  OrderStatus,
  OrderTab,
  PaymentMethod,
  QueueOrder,
} from "@/types/orders";

import { getShopOrderAmounts } from "./amounts";
import {
  mapOrderDetails,
  mapOrderListItem,
  resolveFulfillmentStep,
} from "./mapper";
import {
  collectOrderPayment,
  fetchOrder,
  fetchOrderDocuments,
  fetchShopOrders,
  runOrderTransaction,
  updateOrderFields,
  type PaymentResult,
  type RawOrder,
} from "./repository";
import { toOrderStatus } from "./status";
import { buildOrderTabs } from "./tabs";

const RAW_STATUS_BY_STEP: Record<number, string> = {
  0: "accepted",
  1: "printing",
  2: "in_progress",
  3: "ready",
  4: "completed",
};

const FULFILLMENT_STEP_COUNT = Object.keys(RAW_STATUS_BY_STEP).length;

async function requireOwnedOrder(uid: string, id: string): Promise<RawOrder> {
  const raw = await fetchOrder(id);

  if (!raw || raw.data.shopId !== uid) {
    throw new Error("Order not found.");
  }

  return raw;
}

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

  return mapOrderDetails(raw.id, raw.data, documents);
}

export async function acceptOrder(uid: string, id: string): Promise<void> {
  const raw = await requireOwnedOrder(uid, id);
  const status = toOrderStatus(raw.data.orderStatus);
  const current = resolveFulfillmentStep(raw.data);

  if (status === "Rejected") {
    throw new Error("Rejected orders cannot be accepted.");
  }

  if (status === "Completed") {
    throw new Error("This order is already completed.");
  }

  if (current >= 1) {
    throw new Error("This order has already been accepted.");
  }

  await updateOrderFields(id, {
    orderStatus: RAW_STATUS_BY_STEP[0],
    fulfillmentStep: 1,
    "fulfillmentTimestamps.0": FieldValue.serverTimestamp(),
  });
}

export async function rejectOrder(uid: string, id: string): Promise<void> {
  const raw = await requireOwnedOrder(uid, id);
  const status = toOrderStatus(raw.data.orderStatus);

  if (status === "Completed") {
    throw new Error("Completed orders cannot be rejected.");
  }

  await updateOrderFields(id, { orderStatus: "rejected" });
}

export async function advanceFulfillment(
  uid: string,
  id: string,
  step: number
): Promise<void> {
  const raw = await requireOwnedOrder(uid, id);
  const status = toOrderStatus(raw.data.orderStatus);

  if (status === "Rejected") {
    throw new Error("Rejected orders cannot be progressed.");
  }

  if (
    !Number.isInteger(step) ||
    step < 0 ||
    step >= FULFILLMENT_STEP_COUNT
  ) {
    throw new Error("Invalid fulfillment step.");
  }

  if (step === FULFILLMENT_STEP_COUNT - 1) {
    throw new Error("Complete the order through counter handover.");
  }

  const current = resolveFulfillmentStep(raw.data);

  if (step !== current) {
    throw new Error("Fulfillment steps must be completed in order.");
  }

  await updateOrderFields(id, {
    orderStatus: RAW_STATUS_BY_STEP[step],
    fulfillmentStep: step + 1,
    [`fulfillmentTimestamps.${step}`]: FieldValue.serverTimestamp(),
  });
}

export async function completeHandover(
  uid: string,
  id: string,
  pin: string
): Promise<void> {
  const raw = await requireOwnedOrder(uid, id);
  const status = toOrderStatus(raw.data.orderStatus);

  if (status === "Rejected") {
    throw new Error("Rejected orders cannot be handed over.");
  }

  const entered = pin.trim();

  if (!/^\d{4}$/.test(entered)) {
    throw new Error("Enter a valid 4-digit pickup code.");
  }

  if (entered !== (raw.data.pickupPin ?? "").trim()) {
    throw new Error("That code does not match this order.");
  }

  const current = resolveFulfillmentStep(raw.data);

  if (current < 3) {
    throw new Error("Finish production before handing over this order.");
  }

  const fields: Record<string, unknown> = {
    orderStatus: RAW_STATUS_BY_STEP[4],
    fulfillmentStep: 5,
    "fulfillmentTimestamps.4": FieldValue.serverTimestamp(),
  };

  if (current < 4) {
    fields["fulfillmentTimestamps.3"] = FieldValue.serverTimestamp();
  }

  await updateOrderFields(id, fields);
}

export async function collectPayment(
  uid: string,
  id: string,
  payment: { amount: number; method: PaymentMethod }
): Promise<PaymentResult> {
  await requireOwnedOrder(uid, id);

  return collectOrderPayment(id, payment.amount, payment.method);
}

export interface CompleteOrderResult {
  amountPaid: number;
  balanceDue: number;
}

export async function completeOrder(
  uid: string,
  id: string,
  request: {
    pin: string;
    payment?: { amount: number; method: PaymentMethod };
  }
): Promise<CompleteOrderResult> {
  await requireOwnedOrder(uid, id);

  const entered = request.pin.trim();

  return runOrderTransaction(id, (data, update) => {
    if (data.shopId !== uid) {
      throw new Error("Order not found.");
    }

    if (!/^\d{4}$/.test(entered)) {
      throw new Error("Enter a valid 4-digit pickup code.");
    }

    if (entered !== (data.pickupPin ?? "").trim()) {
      throw new Error("That code does not match this order.");
    }

    const status = toOrderStatus(data.orderStatus);

    if (status === "Rejected") {
      throw new Error("Rejected orders cannot be handed over.");
    }

    const current = resolveFulfillmentStep(data);

    if (current < 3) {
      throw new Error("Finish production before handing over this order.");
    }

    const fields: Record<string, unknown> = {
      orderStatus: RAW_STATUS_BY_STEP[4],
      fulfillmentStep: 5,
      "fulfillmentTimestamps.4": FieldValue.serverTimestamp(),
    };

    if (current < 4) {
      fields["fulfillmentTimestamps.3"] = FieldValue.serverTimestamp();
    }

    const { total, paid: currentPaid, balanceDue } = getShopOrderAmounts(data);
    let nextPaid = currentPaid;
    let nextBalance = balanceDue;

    if (request.payment) {
      const { amount, method } = request.payment;

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Enter a valid payment amount.");
      }

      if (nextBalance <= 0) {
        throw new Error("This order is already fully paid.");
      }

      if (amount > nextBalance + 0.001) {
        throw new Error("Amount exceeds the balance due.");
      }

      nextPaid = Math.min(total, currentPaid + amount);
      nextBalance = Math.max(0, total - nextPaid);

      fields.amountPaid = nextPaid;
      fields.balanceDue = nextBalance;
      fields.paymentMethod = method;
      fields.paymentStatus =
        nextBalance <= 0 ? "paid" : nextPaid > 0 ? "partial" : "pending";
    }

    update(fields);

    return { amountPaid: nextPaid, balanceDue: nextBalance };
  });
}

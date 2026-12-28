import "server-only";

import { getShopOnlinePayable, getShopOrderAmounts } from "@/lib/orders/amounts";
import { toOrderStatus } from "@/lib/orders/status";
import type { FirestoreOrder } from "@/types/order-firestore";

export type WalletPaymentOption =
  | "pay_full"
  | "pay_advance"
  | "cod"
  | "pay_at_shop"
  | "unknown";

const EPSILON = 0.001;

function asFiniteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asLowerString(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getOrderTotal(order: FirestoreOrder): number {
  return getShopOrderAmounts(order).total;
}

function getOnlineShare(order: FirestoreOrder): number {
  const total = getOrderTotal(order);
  const percent = asFiniteNumber(order.onlinePaymentPercent);
  const payable = getShopOnlinePayable(order);

  if (percent !== null && percent >= 100 - EPSILON) {
    return total;
  }
  if (payable >= total - EPSILON && total > 0) {
    return total;
  }
  if (payable > 0) {
    return Math.min(total, payable);
  }
  if (percent !== null && percent > 0 && total > 0) {
    return Math.min(total, (total * Math.min(percent, 100)) / 100);
  }
  return 0;
}

export function classifyWalletPaymentOption(order: FirestoreOrder): WalletPaymentOption {
  const total = getOrderTotal(order);
  const onlineShare = getOnlineShare(order);
  const mode = asLowerString(order.fulfillmentMode);
  const method = asLowerString(order.paymentMethod);

  if (onlineShare > 0) {
    return total > 0 && onlineShare >= total - EPSILON ? "pay_full" : "pay_advance";
  }
  if (mode === "delivery" || method.includes("cod")) return "cod";
  if (mode === "pickup") return "pay_at_shop";
  return "unknown";
}

export function getWalletCredit(order: FirestoreOrder): number {
  if (toOrderStatus(order.orderStatus) !== "Completed") return 0;

  const option = classifyWalletPaymentOption(order);
  if (option !== "pay_full" && option !== "pay_advance" && option !== "cod") {
    return 0;
  }

  const paid = getShopOrderAmounts(order).paid;
  if (paid <= 0) return 0;

  const eligiblePaid =
    option === "pay_advance" ? Math.min(paid, getOnlineShare(order)) : paid;

  return roundMoney(Math.max(0, eligiblePaid));
}

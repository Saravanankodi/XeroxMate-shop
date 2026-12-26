import "server-only";

import type { FirestoreOrder } from "@/types/order-firestore";

export type WalletPaymentOption =
  | "pay_full"
  | "pay_advance"
  | "cod"
  | "pay_at_shop"
  | "unknown";

const EPSILON = 0.001;

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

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
  const total = asNumber(order.totalAmount);
  if (total > 0) return total;
  return asNumber(order.pricing?.totalAmount);
}

function getOnlineShare(order: FirestoreOrder): number {
  const total = getOrderTotal(order);
  const percent = asFiniteNumber(order.onlinePaymentPercent);
  const payable = asFiniteNumber(order.onlinePayableAmount);

  if (percent !== null && percent >= 100 - EPSILON) {
    return total > 0 ? total : asNumber(payable);
  }
  if (payable !== null && total > 0 && payable >= total - EPSILON) {
    return total;
  }
  if (payable !== null && payable > 0) {
    return total > 0 ? Math.min(total, payable) : payable;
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
  const option = classifyWalletPaymentOption(order);
  if (option !== "pay_full" && option !== "pay_advance" && option !== "cod") {
    return 0;
  }

  const paid = asNumber(order.amountPaid);
  if (paid <= 0) return 0;

  const eligiblePaid =
    option === "pay_advance" ? Math.min(paid, getOnlineShare(order)) : paid;
  const platformFee = asNumber(order.pricing?.platformFee);

  return roundMoney(Math.max(0, eligiblePaid - platformFee));
}

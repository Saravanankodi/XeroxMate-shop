import type { FirestoreOrder } from "@/types/order-firestore";

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface ShopOrderAmounts {
  total: number;
  paid: number;
  balanceDue: number;
}

export function getShopOrderAmounts(order: FirestoreOrder): ShopOrderAmounts {
  const pricing = order.pricing ?? ({} as FirestoreOrder["pricing"]);
  const customerTotal = asNumber(
    order.totalAmount,
    asNumber(pricing.totalAmount)
  );
  const platformFee = asNumber(pricing.platformFee);
  const total = roundMoney(Math.max(0, customerTotal - platformFee));
  const paid = roundMoney(Math.min(total, Math.max(0, asNumber(order.amountPaid))));
  const balanceDue = roundMoney(Math.max(0, total - paid));

  return { total, paid, balanceDue };
}

export function getShopOnlinePayable(order: FirestoreOrder): number {
  const { total } = getShopOrderAmounts(order);
  const payable = asNumber(order.onlinePayableAmount);
  return roundMoney(Math.max(0, Math.min(total, payable)));
}

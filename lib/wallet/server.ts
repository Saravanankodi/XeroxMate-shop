import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import type { ShopOverview, WithdrawalAccount } from "@/types/shop";
import type {
  WalletOverview,
  WalletPayoutAccount,
  WithdrawalDestinationSnapshot,
  WithdrawalRecord,
  WithdrawalStatus,
  WithdrawalTabId,
} from "@/types/wallet";
import {
  getFirestoreDb,
  getOrdersCollection,
  getWithdrawalRequestDocument,
  getWithdrawalRequestsCollection,
} from "@/lib/firebase/firestore";
import { getShopOverview } from "@/lib/shop/server";
import { toMillis } from "@/lib/orders/mapper";
import type { FirestoreOrder } from "@/types/order-firestore";

import {
  HISTORY_STATUSES,
  MIN_WITHDRAWAL_AMOUNT,
  REQUEST_STATUSES,
  RESERVING_STATUSES,
  WALLET_CURRENCY,
} from "./constants";
import { getWalletCredit } from "./eligibility";
import { emitShopNotification } from "@/lib/notifications/service";

type Data = Record<string, unknown>;

const DAY_MS = 24 * 60 * 60 * 1000;

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function maskAccountNumber(accountNumber: string): string {
  const digits = accountNumber.replace(/\D/g, "");
  if (digits.length <= 4) return digits;
  return `**** **** ${digits.slice(-4)}`;
}

function toPayoutAccount(account: WithdrawalAccount): WalletPayoutAccount {
  const digits = account.accountNumber.replace(/\D/g, "");
  return {
    id: account.id,
    accountHolder: account.accountHolder,
    bankName: account.bankName,
    branch: account.branch,
    ifsc: account.ifsc,
    accountNumberMasked: maskAccountNumber(account.accountNumber),
    accountNumberLast4: digits.slice(-4),
    isPrimary: account.isPrimary,
  };
}

function toDestinationSnapshot(account: WithdrawalAccount): WithdrawalDestinationSnapshot {
  const digits = account.accountNumber.replace(/\D/g, "");
  return {
    accountHolder: account.accountHolder,
    bankName: account.bankName,
    branch: account.branch,
    ifsc: account.ifsc,
    accountNumberMasked: maskAccountNumber(account.accountNumber),
    accountNumberLast4: digits.slice(-4),
  };
}

function normalizeStatus(value: unknown): WithdrawalStatus {
  const status = asString(value).toLowerCase();
  if (
    status === "pending" ||
    status === "processing" ||
    status === "completed" ||
    status === "rejected" ||
    status === "cancelled"
  ) {
    return status;
  }
  return "pending";
}

function mapWithdrawal(id: string, data: Data): WithdrawalRecord {
  const destination = (data.destination ?? {}) as Data;
  return {
    id,
    shopId: asString(data.shopId),
    reference: asString(data.reference, id),
    amount: roundMoney(asNumber(data.amount)),
    currency: WALLET_CURRENCY,
    status: normalizeStatus(data.status),
    destinationAccountId: asString(data.destinationAccountId),
    destination: {
      accountHolder: asString(destination.accountHolder),
      bankName: asString(destination.bankName),
      branch: asString(destination.branch),
      ifsc: asString(destination.ifsc),
      accountNumberMasked: asString(destination.accountNumberMasked),
      accountNumberLast4: asString(destination.accountNumberLast4),
    },
    note: typeof data.note === "string" && data.note.trim() ? data.note : null,
    failureReason:
      typeof data.failureReason === "string" && data.failureReason.trim()
        ? data.failureReason
        : null,
    requestedAt: toMillis(data.requestedAt as never) || toMillis(data.createdAt as never),
    processedAt: toMillis(data.processedAt as never) || null,
    cancelledAt: toMillis(data.cancelledAt as never) || null,
  };
}

function pickPayoutAccount(overview: ShopOverview): WithdrawalAccount | null {
  const accounts = overview.withdrawalAccounts;
  if (accounts.length === 0) return null;
  return accounts.find((a) => a.isPrimary) ?? accounts[0];
}

async function fetchShopOrders(uid: string): Promise<FirestoreOrder[]> {
  const snapshot = await getOrdersCollection().where("shopId", "==", uid).get();
  return snapshot.docs.map((doc) => doc.data() as FirestoreOrder);
}

async function fetchShopWithdrawals(uid: string): Promise<WithdrawalRecord[]> {
  const snapshot = await getWithdrawalRequestsCollection()
    .where("shopId", "==", uid)
    .get();
  return snapshot.docs.map((doc) => mapWithdrawal(doc.id, doc.data() as Data));
}

function computeOverview(
  orders: FirestoreOrder[],
  withdrawals: WithdrawalRecord[],
  payoutAccount: WithdrawalAccount | null
): WalletOverview {
  const now = Date.now();
  const since7d = now - 7 * DAY_MS;

  let totalEarned = 0;
  let ordersCredited = 0;
  let last7DaysEarnings = 0;
  let last7DaysOrders = 0;

  for (const order of orders) {
    const credit = getWalletCredit(order);
    if (credit <= 0) continue;
    totalEarned += credit;
    ordersCredited += 1;

    const createdAt = toMillis(order.createdAt);
    if (createdAt >= since7d) {
      last7DaysEarnings += credit;
      last7DaysOrders += 1;
    }
  }

  let reserved = 0;
  let pendingAmount = 0;
  let pendingCount = 0;

  for (const w of withdrawals) {
    if ((RESERVING_STATUSES as readonly string[]).includes(w.status)) {
      reserved += w.amount;
    }
    if ((REQUEST_STATUSES as readonly string[]).includes(w.status)) {
      pendingAmount += w.amount;
      pendingCount += 1;
    }
  }

  totalEarned = roundMoney(totalEarned);
  reserved = roundMoney(reserved);
  pendingAmount = roundMoney(pendingAmount);

  return {
    totalEarned,
    pendingAmount,
    availableBalance: roundMoney(Math.max(0, totalEarned - reserved)),
    ordersCredited,
    pendingCount,
    last7DaysEarnings: roundMoney(last7DaysEarnings),
    last7DaysOrders,
    averageOrderValue: ordersCredited > 0 ? roundMoney(totalEarned / ordersCredited) : 0,
    minWithdrawal: MIN_WITHDRAWAL_AMOUNT,
    currency: WALLET_CURRENCY,
    payoutAccount: payoutAccount ? toPayoutAccount(payoutAccount) : null,
  };
}

async function getOwnedOverviewData(uid: string) {
  const [shopOverview, orders, withdrawals] = await Promise.all([
    getShopOverview(uid),
    fetchShopOrders(uid),
    fetchShopWithdrawals(uid),
  ]);
  const payoutAccount = pickPayoutAccount(shopOverview);
  return { shopOverview, orders, withdrawals, payoutAccount };
}

export async function getWalletOverview(uid: string): Promise<WalletOverview> {
  const { orders, withdrawals, payoutAccount } = await getOwnedOverviewData(uid);
  return computeOverview(orders, withdrawals, payoutAccount);
}

export async function listWithdrawalRequests(
  uid: string,
  tab: WithdrawalTabId
): Promise<WithdrawalRecord[]> {
  const withdrawals = await fetchShopWithdrawals(uid);
  const allowed = tab === "history" ? HISTORY_STATUSES : REQUEST_STATUSES;
  return withdrawals
    .filter((w) => (allowed as readonly string[]).includes(w.status))
    .sort((a, b) => b.requestedAt - a.requestedAt);
}

function buildReference() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `WD-${y}${m}${day}-${rand}`;
}

export async function createWithdrawalRequest(
  uid: string,
  input: { amount?: unknown; note?: unknown }
): Promise<WithdrawalRecord> {
  const amount = roundMoney(asNumber(input.amount, NaN));
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Enter a valid withdrawal amount.");
  }
  if (amount < MIN_WITHDRAWAL_AMOUNT) {
    throw new Error(`Minimum withdrawal is ?${MIN_WITHDRAWAL_AMOUNT.toFixed(2)}.`);
  }

  const note = typeof input.note === "string" ? input.note.trim().slice(0, 200) : "";
  const { shopOverview, orders, withdrawals, payoutAccount } = await getOwnedOverviewData(uid);

  if (!payoutAccount) {
    throw new Error("Add a withdrawal account before requesting a payout.");
  }

  const overview = computeOverview(orders, withdrawals, payoutAccount);
  if (amount > overview.availableBalance + 0.001) {
    throw new Error("Amount exceeds your available balance.");
  }

  const ref = getWithdrawalRequestsCollection().doc();
  const now = FieldValue.serverTimestamp();
  const payload = {
    shopId: uid,
    shopName: shopOverview.profile.shopName || "Shop",
    shopPhone: shopOverview.profile.contactPhone || "",
    reference: buildReference(),
    amount,
    currency: WALLET_CURRENCY,
    status: "pending" as const,
    destinationAccountId: payoutAccount.id,
    destination: toDestinationSnapshot(payoutAccount),
    note: note || null,
    failureReason: null,
    requestedBy: uid,
    requestedAt: now,
    createdAt: now,
    updatedAt: now,
    processedAt: null,
    cancelledAt: null,
    processedBy: null,
  };

  await ref.set(payload);

  await emitShopNotification(uid, {
    type: "withdrawal_requested",
    title: "Withdrawal requested",
    body: "Your withdrawal request of Rs." + amount.toFixed(2) + " was submitted.",
    withdrawalId: ref.id,
    href: "/wallet",
    dedupeKey: "withdrawal_requested:" + ref.id,
  });

  return {
    id: ref.id,
    shopId: uid,
    reference: payload.reference,
    amount,
    currency: WALLET_CURRENCY,
    status: "pending",
    destinationAccountId: payoutAccount.id,
    destination: payload.destination,
    note: payload.note,
    failureReason: null,
    requestedAt: Date.now(),
    processedAt: null,
    cancelledAt: null,
  };
}

export async function cancelWithdrawalRequest(
  uid: string,
  id: string
): Promise<void> {
  const ref = getWithdrawalRequestDocument(id);
  const db = getFirestoreDb();

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      throw new Error("Withdrawal request not found.");
    }
    const data = snap.data() as Data;
    if (asString(data.shopId) !== uid) {
      throw new Error("Withdrawal request not found.");
    }
    const status = normalizeStatus(data.status);
    if (status !== "pending") {
      throw new Error("Only pending requests can be cancelled.");
    }
    tx.update(ref, {
      status: "cancelled",
      cancelledAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      failureReason: "Cancelled by shop",
    });
  });

  await emitShopNotification(uid, {
    type: "withdrawal_cancelled",
    title: "Withdrawal cancelled",
    body: "Your withdrawal request was cancelled.",
    withdrawalId: id,
    href: "/wallet",
    dedupeKey: "withdrawal_cancelled:" + id,
  });
}


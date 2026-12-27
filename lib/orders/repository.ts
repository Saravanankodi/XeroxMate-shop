import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import {
  getFirestoreDb,
  getOrderDocument,
  getOrderDocumentsCollection,
  getOrdersCollection,
} from "@/lib/firebase/firestore";
import type {
  FirestoreOrder,
  FirestoreOrderDocument,
} from "@/types/order-firestore";

export interface RawOrder {
  id: string;
  data: FirestoreOrder;
}

export interface RawOrderDocument {
  id: string;
  data: FirestoreOrderDocument;
}

export async function fetchShopOrders(uid: string): Promise<RawOrder[]> {
  const snapshot = await getOrdersCollection().where("shopId", "==", uid).get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    data: doc.data() as FirestoreOrder,
  }));
}

export async function fetchOrder(
  identifier: string
): Promise<RawOrder | null> {
  const value = identifier.trim();

  if (!value) {
    return null;
  }

  // First: search using the Firestore document ID.
  const documentSnapshot = await getOrderDocument(value).get();

  if (documentSnapshot.exists) {
    return {
      id: documentSnapshot.id,
      data: documentSnapshot.data() as FirestoreOrder,
    };
  }

  // Fallback: search using the orderCode.
  const snapshot = await getOrdersCollection()
    .where("orderCode", "==", value)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];

  return {
    id: doc.id,
    data: doc.data() as FirestoreOrder,
  };
}

export async function fetchOrderDocuments(
  orderId: string
): Promise<RawOrderDocument[]> {
  const snapshot = await getOrderDocumentsCollection(orderId).get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    data: doc.data() as FirestoreOrderDocument,
  }));
}

export async function fetchOrderDocument(
  orderId: string,
  documentId: string
): Promise<RawOrderDocument | null> {
  const snapshot = await getOrderDocumentsCollection(orderId)
    .doc(documentId)
    .get();

  if (!snapshot.exists) {
    return null;
  }

  return { id: snapshot.id, data: snapshot.data() as FirestoreOrderDocument };
}

export async function updateOrderFields(
  id: string,
  fields: Record<string, unknown>
): Promise<void> {
  await getOrderDocument(id).update({
    ...fields,
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function runOrderTransaction<T>(
  id: string,
  handler: (
    data: FirestoreOrder,
    update: (fields: Record<string, unknown>) => void
  ) => T
): Promise<T> {
  const db = getFirestoreDb();
  const documentRef = getOrderDocument(id);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(documentRef);

    if (!snapshot.exists) {
      throw new Error("Order not found.");
    }

    return handler(snapshot.data() as FirestoreOrder, (fields) => {
      transaction.update(documentRef, {
        ...fields,
        updatedAt: FieldValue.serverTimestamp(),
      });
    });
  });
}

export interface PaymentResult {
  amountPaid: number;
  balanceDue: number;
  paymentStatus: string;
}

export async function collectOrderPayment(
  id: string,
  amount: number,
  method: string
): Promise<PaymentResult> {
  const db = getFirestoreDb();
  const documentRef = getOrderDocument(id);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(documentRef);

    if (!snapshot.exists) {
      throw new Error("Order not found.");
    }

    const data = snapshot.data() as FirestoreOrder;
    const total = Number(data.totalAmount) || 0;
    const currentPaid = Number(data.amountPaid) || 0;
    const balanceDue = Math.max(0, total - currentPaid);

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Enter a valid payment amount.");
    }

    if (balanceDue <= 0) {
      throw new Error("This order is already fully paid.");
    }

    if (amount > balanceDue + 0.001) {
      throw new Error("Amount exceeds the balance due.");
    }

    const nextPaid = Math.min(total, currentPaid + amount);
    const nextBalance = Math.max(0, total - nextPaid);
    const paymentStatus =
      nextBalance <= 0 ? "paid" : nextPaid > 0 ? "partial" : "pending";

    transaction.update(documentRef, {
      amountPaid: nextPaid,
      balanceDue: nextBalance,
      paymentStatus,
      paymentMethod: method,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {
      amountPaid: nextPaid,
      balanceDue: nextBalance,
      paymentStatus,
    };
  });
}

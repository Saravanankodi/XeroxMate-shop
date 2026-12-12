import "server-only";

import {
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

export async function fetchOrder(id: string): Promise<RawOrder | null> {
  const snapshot = await getOrderDocument(id).get();

  if (!snapshot.exists) {
    return null;
  }

  return { id: snapshot.id, data: snapshot.data() as FirestoreOrder };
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

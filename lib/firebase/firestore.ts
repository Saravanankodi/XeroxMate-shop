import "server-only";

import { getFirestore } from "firebase-admin/firestore";

import { getFirebaseAdminApp } from "@/lib/firebase/admin";

export function getFirestoreDb() {
  return getFirestore(getFirebaseAdminApp());
}

export function getShopDocument(uid: string) {
  return getFirestoreDb().collection("shops").doc(uid);
}

export function getPricingAndServicesCollection(uid: string) {
  return getShopDocument(uid).collection("pricingAndServices");
}

export function getWithdrawalAccountsCollection(uid: string) {
  return getShopDocument(uid).collection("withdrawalAccounts");
}

export function getOrdersCollection() {
  return getFirestoreDb().collection("orders");
}

export function getOrderDocument(id: string) {
  return getOrdersCollection().doc(id);
}

export function getOrderDocumentsCollection(orderId: string) {
  return getOrderDocument(orderId).collection("documents");
}

export function getWithdrawalRequestsCollection() {
  return getFirestoreDb().collection("withdrawalRequests");
}

export function getWithdrawalRequestDocument(id: string) {
  return getWithdrawalRequestsCollection().doc(id);
}

export function getReviewsCollection() {
  return getFirestoreDb().collection("reviews");
}

export function getReviewDocument(id: string) {
  return getReviewsCollection().doc(id);
}

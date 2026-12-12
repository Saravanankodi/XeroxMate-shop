"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import {
  getFirebaseFirestore,
  isFirebaseConfigured,
} from "@/lib/firebase/client";
import { mapOrderListItem } from "@/lib/orders/mapper";
import type { FirestoreOrder } from "@/types/order-firestore";
import type { QueueOrder } from "@/types/orders";

let warnedAboutRules = false;

function handleLiveError(error: unknown) {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";

  if (code === "permission-denied") {
    if (!warnedAboutRules) {
      warnedAboutRules = true;
      console.warn(
        "Live order updates are disabled: Firestore rules deny this shop read access to `orders`."
      );
    }
    return;
  }

  console.error("Orders live sync failed", error);
}

export function useOrdersLive(
  uid: string,
  initialOrders: QueueOrder[]
): QueueOrder[] {
  const [orders, setOrders] = useState<QueueOrder[]>(initialOrders);

  useEffect(() => {
    if (!uid || !isFirebaseConfigured()) {
      return;
    }

    let unsubscribe: (() => void) | undefined;

    try {
      const db = getFirebaseFirestore();
      const liveQuery = query(
        collection(db, "orders"),
        where("shopId", "==", uid)
      );

      unsubscribe = onSnapshot(
        liveQuery,
        (snapshot) => {
          const next = snapshot.docs
            .map((doc) =>
              mapOrderListItem(doc.id, doc.data() as FirestoreOrder)
            )
            .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

          setOrders(next);
        },
        (error) => {
          handleLiveError(error);
        }
      );
    } catch (error) {
      handleLiveError(error);
    }

    return () => {
      unsubscribe?.();
    };
  }, [uid]);

  return orders;
}

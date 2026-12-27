
"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import {
  getFirebaseAuth,
  getFirebaseFirestore,
  isFirebaseConfigured,
} from "@/lib/firebase/client";

import { mapOrderListItem } from "@/lib/orders/mapper";
import type { FirestoreOrder } from "@/types/order-firestore";
import type { QueueOrder } from "@/types/orders";

export function useOrdersLive(
  uid: string,
  initialOrders: QueueOrder[]
): QueueOrder[] {
  const [orders, setOrders] = useState<QueueOrder[]>(initialOrders);

  useEffect(() => {
    if (!uid || !isFirebaseConfigured()) {
      return;
    }

    let unsubscribeOrders: (() => void) | undefined;

    const auth = getFirebaseAuth();

    // Wait for Firebase to restore the client authentication session.
    const unsubscribeAuth = onAuthStateChanged(
      auth,
      (user) => {
        // Remove any previous Firestore subscription.
        unsubscribeOrders?.();
        unsubscribeOrders = undefined;

        if (!user) {
          console.warn(
            "Live order sync waiting: no authenticated Firebase client user."
          );
          return;
        }

        // Ensure the browser user matches the server session.
        if (user.uid !== uid) {
          console.error(
            "Live order sync stopped: Firebase Auth UID does not match server session UID.",
            {
              clientUid: user.uid,
              serverUid: uid,
            }
          );
          return;
        }

        console.info("Firebase client authenticated. Starting live orders.", {
          uid: user.uid,
        });

        try {
          const db = getFirebaseFirestore();

          const liveQuery = query(
            collection(db, "orders"),
            where("shopId", "==", uid)
          );

          unsubscribeOrders = onSnapshot(
            liveQuery,
            (snapshot) => {
              const nextOrders = snapshot.docs
                .map((doc) =>
                  mapOrderListItem(
                    doc.id,
                    doc.data() as FirestoreOrder
                  )
                )
                .sort(
                  (a, b) =>
                    (b.createdAt ?? 0) - (a.createdAt ?? 0)
                );

              setOrders(nextOrders);

              console.info(
                `Live orders synchronized: ${nextOrders.length} orders.`
              );
            },
            (error) => {
              console.error(
                "Firestore live order listener failed:",
                {
                  code: error.code,
                  message: error.message,
                }
              );
            }
          );
        } catch (error) {
          console.error("Could not initialize live orders:", error);
        }
      },
      (error) => {
        console.error("Firebase authentication observer failed:", error);
      }
    );

    return () => {
      unsubscribeAuth();
      unsubscribeOrders?.();
    };
  }, [uid]);

  return orders;
}

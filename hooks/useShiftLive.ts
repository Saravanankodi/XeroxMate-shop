
"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  doc,
  onSnapshot,
} from "firebase/firestore";

import {
  getFirebaseAuth,
  getFirebaseFirestore,
  isFirebaseConfigured,
} from "@/lib/firebase/client";

import { normalizeShift } from "@/components/profile/normalize";
import type { ShopShift } from "@/types/shop";

export function useShiftLive(
  uid: string,
  initialShift: ShopShift
): ShopShift {
  const [shift, setShift] = useState<ShopShift>(initialShift);

  useEffect(() => {
    if (!uid || !isFirebaseConfigured()) {
      return;
    }

    let unsubscribeDoc: (() => void) | undefined;

    const auth = getFirebaseAuth();

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribeDoc?.();
        unsubscribeDoc = undefined;

        if (!user) {
          console.warn(
            "Live shift sync waiting: no authenticated Firebase client user."
          );
          return;
        }

        if (user.uid !== uid) {
          console.error(
            "Live shift sync stopped: Firebase Auth UID mismatch.",
            {
              clientUid: user.uid,
              serverUid: uid,
            }
          );
          return;
        }

        console.info(
          "Firebase client authenticated. Starting live shift sync.",
          { uid: user.uid }
        );

        try {
          const db = getFirebaseFirestore();

          const shopRef = doc(db, "shops", uid);

          unsubscribeDoc = onSnapshot(
            shopRef,
            (snapshot) => {
              const nextShift = normalizeShift(
                snapshot.exists()
                  ? snapshot.data()
                  : undefined
              );

              setShift(nextShift);

              console.info(
                "Live shift synchronized:",
                nextShift.isActive
              );
            },
            (error) => {
              console.error(
                "Firestore live shift listener failed:",
                {
                  code: error.code,
                  message: error.message,
                }
              );
            }
          );
        } catch (error) {
          console.error(
            "Could not initialize live shift synchronization:",
            error
          );
        }
      },
      (error) => {
        console.error(
          "Firebase authentication observer failed:",
          error
        );
      }
    );

    return () => {
      unsubscribeAuth();
      unsubscribeDoc?.();
    };
  }, [uid]);

  return shift;
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { getFirebaseAuth, getFirebaseFirestore, isFirebaseConfigured } from "@/lib/firebase/client";
import { createOrderNotification } from "@/lib/notifications/client";
import type { NotificationItem } from "@/types/notifications-ui";

const SEEN_KEY_PREFIX = "xm_seen_order_ids_";

function loadSeen(uid: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(SEEN_KEY_PREFIX + uid);
    const arr = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveSeen(uid: string, ids: Set<string>) {
  if (typeof window === "undefined") return;
  const arr = Array.from(ids).slice(-200);
  window.localStorage.setItem(SEEN_KEY_PREFIX + uid, JSON.stringify(arr));
}

export function useNotificationsLive(uid: string, initial: NotificationItem[]): NotificationItem[] {
  const [items, setItems] = useState<NotificationItem[]>(initial);

  const refresh = useCallback(async () => {
    if (!uid) return;
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { notifications?: NotificationItem[] };
      if (Array.isArray(data.notifications)) setItems(data.notifications);
    } catch {
      // ignore
    }
  }, [uid]);

  useEffect(() => {
    if (!uid) return;

    void refresh();
    const interval = setInterval(() => {
      void refresh();
    }, 15000);

    const onFocus = () => void refresh();
    const onRefresh = () => void refresh();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    window.addEventListener("notifications:refresh", onRefresh as EventListener);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
      window.removeEventListener("notifications:refresh", onRefresh as EventListener);
    };
  }, [uid, refresh]);

  useEffect(() => {
    if (!uid || !isFirebaseConfigured()) return;

    let unsubscribeOrders: (() => void) | undefined;
    const auth = getFirebaseAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeOrders?.();
      unsubscribeOrders = undefined;
      if (!user || user.uid !== uid) return;

      const db = getFirebaseFirestore();
      // In-app fallback for externally-created orders: detect new order IDs and create a deduped notification.
      const seen = loadSeen(uid);
      let seeded = seen.size > 0;
      const ordersQ = query(collection(db, "orders"), where("shopId", "==", uid));
      unsubscribeOrders = onSnapshot(
        ordersQ,
        (snapshot) => {
          const ids = snapshot.docs.map((d) => ({
            id: d.id,
            code: (d.data() as { orderCode?: string }).orderCode,
          }));

          if (!seeded) {
            ids.forEach((o) => seen.add(o.id));
            saveSeen(uid, seen);
            seeded = true;
            return;
          }

          for (const o of ids) {
            if (seen.has(o.id)) continue;
            seen.add(o.id);
            void createOrderNotification({
              type: "new_order",
              orderId: o.id,
              orderCode: o.code,
              title: "New order received",
              body: `Order ${o.code ?? o.id} is waiting for action.`,
              dedupeKey: `new_order:${o.id}`,
            }).then(() => {
              window.dispatchEvent(new Event("notifications:refresh"));
            });
          }
          saveSeen(uid, seen);
        },
        () => {
          // orders listener not available; notifications still work via API polling
        }
      );
    });

    return () => {
      unsubscribeAuth();
      unsubscribeOrders?.();
    };
  }, [uid]);

  return items;
}

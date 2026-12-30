"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";

import { markAllNotificationsRead, markNotificationRead, registerPushToken } from "@/lib/notifications/client";
import { enablePushNotifications, getPushPermissionState } from "@/lib/firebase/messaging";
import type { NotificationItem } from "@/types/notifications-ui";

function timeAgo(ms: number): string {
  if (!ms) return "just now";
  const m = Math.floor((Date.now() - ms) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function NotificationBell({
  notifications: items,
}: {
  notifications: NotificationItem[];
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pushState, setPushState] = useState<string>(() => (typeof window === "undefined" ? "default" : getPushPermissionState()));
  const [pushMsg, setPushMsg] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  async function onMarkAll() {
    setBusy(true);
    try {
      await markAllNotificationsRead();
      window.dispatchEvent(new Event("notifications:refresh"));
    } finally {
      setBusy(false);
    }
  }

  async function onOpenItem(n: NotificationItem) {
    if (!n.read) {
      void markNotificationRead(n.id).then(() => window.dispatchEvent(new Event("notifications:refresh"))).catch(() => undefined);
    }
    setOpen(false);
  }

  async function onEnablePush() {
    setBusy(true);
    setPushMsg(null);
    try {
      const token = await enablePushNotifications();
      if (!token) {
        setPushState(getPushPermissionState());
        setPushMsg("Push not enabled (permission denied or unsupported).");
        return;
      }
      await registerPushToken(token, "web");
      setPushState("granted");
      setPushMsg("Push notifications enabled.");
    } catch (e) {
      setPushMsg(e instanceof Error ? e.message : "Could not enable push.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-lg p-2 text-muted transition hover:bg-lilac hover:text-navy"
      >
        <Bell size={20} />
        {unread > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-brand px-1 py-0.5 text-center text-[10px] font-bold leading-none text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(92vw,380px)] rounded-2xl border border-line bg-white shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-navy">Notifications</p>
              <p className="text-xs text-muted">{unread} unread</p>
            </div>
            <button
              type="button"
              onClick={onMarkAll}
              disabled={busy || unread === 0}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-strong disabled:opacity-50"
            >
              <CheckCheck size={14} /> Mark all read
            </button>
          </div>

          {pushState !== "granted" ? (
            <div className="border-b border-line px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted">Get alerts when you&apos;re not in the app.</p>
                <button
                  type="button"
                  onClick={onEnablePush}
                  disabled={busy || pushState === "unsupported"}
                  className="shrink-0 rounded-lg bg-navy px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Enable push
                </button>
              </div>
              {pushMsg ? <p className="mt-2 text-xs text-muted">{pushMsg}</p> : null}
            </div>
          ) : null}

          <div className="max-h-[360px] overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted">No notifications yet.</p>
            ) : (
              items.map((n) => {
                const inner = (
                  <div className={`px-4 py-3 transition hover:bg-lilac/40 ${n.read ? "" : "bg-brand/5"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <p className={`text-sm ${n.read ? "text-ink" : "font-semibold text-navy"}`}>{n.title}</p>
                      <span className="shrink-0 text-[11px] text-muted">{timeAgo(n.createdAt)}</span>
                    </div>
                    {n.body ? <p className="mt-1 text-xs leading-5 text-muted">{n.body}</p> : null}
                  </div>
                );
                return n.href ? (
                  <Link key={n.id} href={n.href} onClick={() => { void onOpenItem(n); }} className="block border-b border-line last:border-b-0">
                    {inner}
                  </Link>
                ) : (
                  <button key={n.id} type="button" onClick={() => void onOpenItem(n)} className="block w-full border-b border-line text-left last:border-b-0">
                    {inner}
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-line px-4 py-2.5">
            <Link href="/notifications" onClick={() => setOpen(false)} className="text-xs font-semibold text-brand-strong">
              View all notifications
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

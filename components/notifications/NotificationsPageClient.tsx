"use client";

import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";

import { useNotificationsLive } from "@/hooks/useNotificationsLive";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/notifications/client";
import type { NotificationItem } from "@/types/notifications-ui";

function formatTime(ms: number) {
  if (!ms) return "";
  return new Date(ms).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
}

export default function NotificationsPageClient({
  uid,
  initialNotifications,
}: {
  uid: string;
  initialNotifications: NotificationItem[];
}) {
  const items = useNotificationsLive(uid, initialNotifications);
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-strong">Inbox</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-navy">Notifications</h1>
          <p className="mt-1 text-sm text-muted">{unread} unread notification{unread === 1 ? "" : "s"}</p>
        </div>
        <button
          type="button"
          onClick={() => void markAllNotificationsRead().then(() => window.dispatchEvent(new Event("notifications:refresh"))).catch(() => undefined)}
          disabled={unread === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-navy transition hover:bg-lilac disabled:opacity-50"
        >
          <CheckCheck size={16} /> Mark all read
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-lilac text-muted">
              <Bell size={22} />
            </div>
            <p className="mt-4 text-base font-semibold text-navy">No notifications yet</p>
            <p className="mt-1 text-sm text-muted">Order and withdrawal updates will appear here.</p>
          </div>
        ) : (
          items.map((n) => {
            const inner = (
              <div className={`flex gap-3 px-4 py-4 transition hover:bg-lilac/40 ${n.read ? "" : "bg-brand/5"}`}>
                <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? "bg-line" : "bg-brand"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className={`text-sm ${n.read ? "text-ink" : "font-semibold text-navy"}`}>{n.title}</p>
                    <span className="shrink-0 text-xs text-muted">{formatTime(n.createdAt)}</span>
                  </div>
                  {n.body ? <p className="mt-1 text-sm leading-6 text-muted">{n.body}</p> : null}
                </div>
              </div>
            );

            return n.href ? (
              <Link
                key={n.id}
                href={n.href}
                onClick={() => { if (!n.read) void markNotificationRead(n.id).then(() => window.dispatchEvent(new Event("notifications:refresh"))).catch(() => undefined); }}
                className="block border-b border-line last:border-b-0"
              >
                {inner}
              </Link>
            ) : (
              <button
                key={n.id}
                type="button"
                onClick={() => { if (!n.read) void markNotificationRead(n.id).then(() => window.dispatchEvent(new Event("notifications:refresh"))).catch(() => undefined); }}
                className="block w-full border-b border-line text-left last:border-b-0"
              >
                {inner}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

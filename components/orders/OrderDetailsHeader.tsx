"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle,
  Phone,
  XCircle,
  Zap,
} from "lucide-react";

import MobilePageHeader from "@/components/layout/MobilePageHeader";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import type { OrderDetails, OrderStatus } from "@/types/orders";

interface OrderDetailsHeaderProps {
  order: OrderDetails;
}

const statusTone: Record<OrderStatus, BadgeTone> = {
  New: "danger",
  "In Progress": "info",
  "Ready for Pickup": "success",
  Completed: "neutral",
  Rejected: "danger",
};

const acceptedStatuses: OrderStatus[] = [
  "In Progress",
  "Ready for Pickup",
  "Completed",
];

export default function OrderDetailsHeader({
  order,
}: OrderDetailsHeaderProps) {
  const [decision, setDecision] = useState<
    "idle" | "accepted" | "rejected"
  >("idle");

  const isAccepted =
    decision === "accepted" ||
    (decision === "idle" &&
      acceptedStatuses.includes(order.statusLabel));

  const displayStatus: OrderStatus =
    decision === "accepted"
      ? "In Progress"
      : decision === "rejected"
        ? "Rejected"
        : order.statusLabel;

  const orderCode = order.orderCode ?? order.id;

  return (
    <>
      <MobilePageHeader title={`Order #${orderCode}`} />

      <header className="dashboard-card p-2 sm:p-4">
        <div className="hidden items-center justify-between gap-3 sm:flex">
          <div className="flex items-center gap-2">
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 rounded-lg px-1 py-1 text-xs  2xl:text-sm font-semibold text-brand-strong transition hover:text-brand"
            >
              <ArrowLeft size={14} />
              Back to Orders
            </Link>
          </div>
        </div>

        <main className="flex max-sm:flex-col gap-2 items-center justify-between">
          <aside>
            <div className="mt-3 flex sm:flex-wrap items-center gap-2">
              <h1 className="hidden font-heading text-2xl font-semibold leading-tight text-navy sm:text-[32px] lg:block xl:text-[36px]">
                Order #{orderCode}
              </h1>

              <Badge tone="info" size="md" className=" max-sm:truncate">
                {order.paidLabel}
              </Badge>

              <Badge tone={statusTone[displayStatus]} size="md">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {displayStatus}
              </Badge>
            </div>

            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted sm:text-sm">
              <CalendarDays size={14} />
              <span>
                Placed {order.placedAt} ({order.placedAgo})
              </span>

              {order.fastTrack ? (
                <>
                  <span className="text-line">•</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-strong">
                    <Zap size={13} />
                    Fast Track Dispatch
                  </span>
                </>
              ) : null}
            </p>
          </aside>

          {isAccepted ? (
            <a
              href={`tel:${order.customer.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong"
            >
              <Phone size={15} />
              <span className="hidden sm:inline">Contact Customer</span>
              <span className="sm:hidden">Contact Customer</span>
            </a>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-end gap-2 max-sm:justify-between sm:w-auto">
              <button
                type="button"
                onClick={() => setDecision("rejected")}
                className="inline-flex max-sm:flex-1 h-9 justify-center items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-danger transition hover:bg-danger-soft"
              >
                <XCircle size={15} />
                <span className="hidden sm:inline">Reject Order</span>
                <span className="sm:hidden">Reject</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision("accepted")}
                className="inline-flex max-sm:flex-1 justify-center h-9 items-center gap-1.5 rounded-lg bg-brand px-4 font-heading text-sm font-bold text-white shadow-sm transition hover:bg-brand-strong"
              >
                <CheckCircle size={15} />
                <span className="hidden sm:inline">Accept Order</span>
                <span className="sm:hidden">Accept</span>
              </button>
            </div>
          )}
        </main>
      </header>
    </>
  );
}

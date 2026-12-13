"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle,
  Loader2,
  Phone,
  XCircle,
  Zap,
} from "lucide-react";

import MobilePageHeader from "@/components/layout/MobilePageHeader";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import { patchOrder } from "@/lib/orders/client";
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
  const router = useRouter();
  const [pending, setPending] = useState<"accept" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const displayStatus = order.statusLabel;
  const isAccepted = acceptedStatuses.includes(displayStatus);
  const isRejected = displayStatus === "Rejected";
  const orderCode = order.orderCode ?? order.id;

  async function decide(action: "accept" | "reject") {
    setPending(action);
    setError(null);

    try {
      await patchOrder(order.id, { action });
      router.refresh();
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Could not update order."
      );
    } finally {
      setPending(null);
    }
  }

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

            {error ? (
              <p className="mt-2 text-xs font-semibold text-danger">{error}</p>
            ) : null}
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
          ) : isRejected ? (
            <div className="flex w-full items-center justify-center gap-2 rounded-lg bg-danger-soft px-4 py-2 text-sm font-semibold text-danger-ink sm:w-auto">
              <XCircle size={15} />
              Order Rejected
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-end gap-2 max-sm:justify-between sm:w-auto">
              <button
                type="button"
                onClick={() => decide("reject")}
                disabled={pending !== null}
                className="inline-flex max-sm:flex-1 h-9 justify-center items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending === "reject" ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <XCircle size={15} />
                )}
                <span className="hidden sm:inline">
                  {pending === "reject" ? "Rejecting…" : "Reject Order"}
                </span>
                <span className="sm:hidden">
                  {pending === "reject" ? "Rejecting…" : "Reject"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => decide("accept")}
                disabled={pending !== null}
                className="inline-flex max-sm:flex-1 justify-center h-9 items-center gap-1.5 rounded-lg bg-brand px-4 font-heading text-sm font-bold text-white shadow-sm transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending === "accept" ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <CheckCircle size={15} />
                )}
                <span className="hidden sm:inline">
                  {pending === "accept" ? "Accepting…" : "Accept Order"}
                </span>
                <span className="sm:hidden">
                  {pending === "accept" ? "Accepting…" : "Accept"}
                </span>
              </button>
            </div>
          )}
        </main>
      </header>
    </>
  );
}

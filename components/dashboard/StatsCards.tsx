
"use client";

import { Info } from "lucide-react";
import StatCard from "./StatCard";
import { QueueOrder } from "@/types/orders";

interface StatsCardsProps {
  orders: QueueOrder[];
}
export default function StatsCards({ orders = [] }: StatsCardsProps) {
  const newOrders = orders.filter(
    (order) => order.status === "New"
  );

  const activeOrders = orders.filter(
    (order) =>
      order.status === "New" ||
      order.status === "In Progress" ||
      order.status === "Ready for Pickup"
  );

  const readyOrders = orders.filter(
    (order) => order.status === "Ready for Pickup"
  );

const collectedAmount = orders.reduce(
  (total, order) => total + (order.paidAmount ?? 0),
  0
);

const pendingAmount = orders.reduce(
  (total, order) => total + (order.balanceDue ?? 0),
  0
);

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="grid gap-2 sm:gap-4 grid-cols-2 xl:grid-cols-4 2xl:gap-6 mb-6">
      <StatCard
        title="New requests"
        value={String(newOrders.length)}
        icon="refresh"
        iconClassName="bg-[#e2e7ff] text-brand-strong"
        valueClassName="text-ink"
        valueFont="display"
        footer={
          <span className="flex items-center gap-1.5 text-xs font-semibold leading-3.5 text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-[#757682]" />
            Awaiting processing
          </span>
        }
      />

      <StatCard
        title="Active orders"
        value={String(activeOrders.length)}
        icon="file"
        iconClassName="bg-brand-strong/10 text-brand-strong"
        valueClassName="text-navy"
        valueFont="heading"
        footer={
          <span className="flex items-center gap-1.5 text-xs font-semibold leading-3.5 text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-strong" />
            {readyOrders.length} pending customer pickup
          </span>
        }
      />

      <StatCard
        title="Collected"
        value={formatCurrency(collectedAmount)}
        icon="rupee"
        iconClassName="bg-lilac text-success"
        valueClassName="text-navy"
        valueFont="heading"
        footer={
          <span className="text-xs font-semibold leading-3.5 text-muted">
            Paid orders
          </span>
        }
      />

      <StatCard
        title="Balance pending"
        value={formatCurrency(pendingAmount)}
        icon="trend"
        iconClassName="bg-[#e2e7ff] text-brand-strong"
        valueClassName="text-danger"
        valueFont="heading"
        footer={
          <span className="flex items-center gap-1.5 text-xs font-semibold leading-3.5 text-danger">
            <Info size={11} />
            Awaiting payment
          </span>
        }
      />
    </div>
  );
}


"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Card from "../ui/Card";
import OrderCard from "./OrderCard";
import { QueueOrder } from "@/types/orders";

interface LiveOrdersProps {
  orders: QueueOrder[];
}
export default function LiveOrders({ orders = [] }: LiveOrdersProps) {
  const [activeTab, setActiveTab] = useState<"New" | "Ready for Pickup">("New");

  const newOrders = orders.filter(
    (order) => order.status === "New"
  );

  const readyOrders = orders.filter(
    (order) => order.status === "Ready for Pickup"
  );

  const activeOrders =
    activeTab === "New" ? newOrders : readyOrders;

  const tabs = [
    {
      label: `New (${newOrders.length})`,
      value: "New" as const,
    },
    {
      label: `Ready for Pickup (${readyOrders.length})`,
      value: "Ready for Pickup" as const,
    },
  ];

  return (
    <section>
      <Card className="flex flex-col gap-3 px-3 sm:px-4 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-heading text-lg font-bold leading-6 text-navy">
            Live Orders
          </h2>

          <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold leading-3.5 text-[#fefcff]">
            {newOrders.length + readyOrders.length} orders active
          </span>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="flex max-w-full flex-wrap items-center gap-1 rounded-xl bg-lilac p-1">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`whitespace-nowrap rounded-lg px-3 py-1 text-[12.25px] sm:text-xs font-semibold leading-4 transition ${
                  activeTab === tab.value
                    ? "bg-white text-navy shadow-sm"
                    : "font-medium text-muted hover:bg-white/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link
            href="/orders"
            className="flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium leading-4 text-brand-strong transition hover:bg-lilac"
          >
            View all <span className="hidden sm:block">archive</span>
            <ArrowRight size={11} />
          </Link>
        </div>
      </Card>

      <div className="mt-2 space-y-2">
        {activeOrders.length > 0 ? (
          activeOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))
        ) : (
          <Card className="p-6 text-center text-xs text-muted">
            No orders to display in this category.
          </Card>
        )}
      </div>
    </section>
  );
}

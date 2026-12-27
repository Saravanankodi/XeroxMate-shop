"use client";

import { useMemo, useState } from "react";
import { Inbox } from "lucide-react";

import OrderCard from "@/components/dashboard/OrderCard";
import OrderFilters from "@/components/orders/OrderFilters";
import OrdersHeader from "@/components/orders/OrdersHeader";
import IconTile from "@/components/ui/IconTile";
import { useOrdersLive } from "@/hooks/useOrdersLive";
import { buildOrderTabs } from "@/lib/orders/tabs";
import type { OrderStatus, QueueOrder } from "@/types/orders";

interface OrdersQueueProps {
  uid: string;
  initialOrders: QueueOrder[];
}

export default function OrdersQueue({
  uid,
  initialOrders,
}: OrdersQueueProps) {
  const orders = useOrdersLive(uid, initialOrders);
  const [activeStatus, setActiveStatus] = useState<OrderStatus>("New");
  const [search, setSearch] = useState("");
  const [unpaidOnly, setUnpaidOnly] = useState(false);

  const tabs = useMemo(() => buildOrderTabs(orders), [orders]);
  
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (order.status !== activeStatus) return false;
      if (unpaidOnly && !order.unpaid) return false;
      if (!query) return true;

      return [order.orderCode ?? order.id, order.customerName, order.phone].some(
        (value) => value.toLowerCase().includes(query)
      );
    });
  }, [orders, activeStatus, search, unpaidOnly]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-2 p-2 sm:px-2 sm:py-3 xl:space-y-2.5 xl:py-3 2xl:px-5 2xl:py-4">
      <OrdersHeader />

      <OrderFilters
        tabs={tabs}
        activeStatus={activeStatus}
        onStatusChange={setActiveStatus}
        search={search}
        onSearchChange={setSearch}
        unpaidOnly={unpaidOnly}
        onUnpaidOnlyChange={setUnpaidOnly}
      />

      {filteredOrders.length > 0 ? (
        <div className="space-y-4 sm:space-y-5">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <div className="dashboard-card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <IconTile icon={Inbox} size="lg" tone="brand" />

          <div>
            <p className="font-heading text-lg font-semibold text-ink">
              No orders in this queue
            </p>
            <p className="mt-1 text-sm text-muted">
              Try another status, clear the search, or reset the filters.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

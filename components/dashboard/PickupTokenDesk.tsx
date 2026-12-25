
"use client";

import { useState } from "react";
import { QrCode, ScanQrCode, Search, CheckCircle2 } from "lucide-react";

import Card from "../ui/Card";
import { QueueOrder } from "@/types/orders";

interface PickupTokenDeskProps {
  orders?: QueueOrder[];
}

export default function PickupTokenDesk({
  orders = [],
}: PickupTokenDeskProps) {
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState("");
  const [matchedOrder, setMatchedOrder] = useState<QueueOrder | null>(null);

  const readyOrders = orders.filter(
    (order) => order.status === "Ready for Pickup"
  );

  const verifyPin = () => {
    setMatchedOrder(null);
    setMessage("");

    const value = pin.trim().toUpperCase();

    if (!value) {
      setMessage("Please enter a pickup PIN or order serial number.");
      return;
    }

    // Search by order code or order document ID.
    const order = orders.find(
      (item) =>
        item.orderCode?.toUpperCase() === value ||
        item.id.toUpperCase() === value
    );

    if (order) {
      setMatchedOrder(order);
      setMessage("Order found successfully.");
      return;
    }

    // PIN verification needs the actual pickup passcode
    // to be available in the order data.
    if (/^\d{4}$/.test(value)) {
      setMessage(
        "PIN verification is not connected yet. Pickup passcode data is required."
      );
      return;
    }

    setMessage("No matching order found. Check the order serial number.");
  };

  return (
    <Card className="flex h-full flex-col gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-base font-semibold leading-[22px] text-ink">
          Pickup Token Desk
        </h3>

        <QrCode size={16} className="text-brand-strong" />
      </div>

      <p className="text-xs leading-4 text-muted">
        Enter 4-digit pickup passcode or order serial number:
      </p>

      <div className="mt-1 flex items-center gap-1">
        <div className="relative min-w-0 flex-1">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#757682]"
          />

          <input
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 30));
              setMessage("");
              setMatchedOrder(null);
            }}
            placeholder="e.g. 2839 or OMX-..."
            className="w-full rounded-lg bg-lilac py-2.5 pl-9 pr-3 text-sm font-semibold text-ink outline-none placeholder:font-semibold placeholder:text-[#9ca3af] focus:ring-1 focus:ring-brand"
          />
        </div>

        <button
          onClick={verifyPin}
          className="shrink-0 rounded-lg bg-navy px-4 py-2 font-heading text-xs font-medium leading-4 text-white transition hover:bg-[#001a52]"
        >
          Verify PIN
        </button>
      </div>

      {message && (
        <p className="text-xs leading-4 text-blue-700">
          {message}
        </p>
      )}

      {matchedOrder && (
        <div className="mt-1 rounded-lg bg-lilac p-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-success" />
            <span className="text-xs font-semibold text-ink">
              Order found
            </span>
          </div>

          <p className="mt-2 text-sm font-semibold text-navy">
            {matchedOrder.customerName}
          </p>

          <p className="text-xs text-muted">
            Order: {matchedOrder.orderCode || matchedOrder.id}
          </p>

          <p className="mt-1 text-xs font-semibold text-brand-strong">
            Status: {matchedOrder.status}
          </p>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
        <span className="text-xs font-semibold leading-3.5 text-muted">
          Pending pickups: {readyOrders.length}
        </span>

        <button
          type="button"
          onClick={() =>
            setMessage("QR scanner integration is not connected yet.")
          }
          className="flex items-center gap-1 text-xs font-semibold leading-3.5 text-brand-strong transition hover:text-brand"
        >
          <ScanQrCode size={12} />
          Open Scanner Cam
        </button>
      </div>
    </Card>
  );
}

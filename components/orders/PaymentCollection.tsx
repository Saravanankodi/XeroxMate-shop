"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  CreditCard,
  IndianRupee,
  Smartphone,
  Wallet,
} from "lucide-react";

import Button from "@/components/ui/Button";
import SectionCard from "@/components/ui/SectionCard";
import { patchOrder } from "@/lib/orders/client";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types/orders";

interface PaymentCollectionProps {
  orderId: string;
  amountDue?: number;
  onCollected?: (amount: number) => void;
}

const paymentMethods: Array<{
  id: PaymentMethod;
  label: string;
  icon: typeof Banknote;
}> = [
  { id: "cash", label: "Cash", icon: Banknote },
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
];

export default function PaymentCollection({
  orderId,
  amountDue = 0,
  onCollected,
}: PaymentCollectionProps) {
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [amount, setAmount] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fullyPaid = amountDue <= 0;

  async function handleSubmit() {
    const value = Number(amount);

    if (!amount || !Number.isFinite(value) || value <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    if (value > amountDue + 0.001) {
      setError("Amount cannot exceed the balance due.");
      return;
    }

    setPending(true);
    setError(null);
    setMessage(null);

    try {
      await patchOrder(orderId, {
        action: "collectPayment",
        amount: value,
        method,
      });
      setAmount("");
      setMessage(`Collected ₹${value.toFixed(2)} via ${method.toUpperCase()}.`);
      onCollected?.(value);
      router.refresh();
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Could not record payment."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <SectionCard
      icon={Wallet}
      title="Payment Collection"
      subtitle={
        fullyPaid
          ? "This order is fully paid."
          : `Collect ₹${amountDue.toFixed(2)} from the customer at pickup.`
      }
    >
      <div className="space-y-2.5">
        <p className="text-xs font-medium text-muted">Collected via</p>

        <div className="grid grid-cols-3 gap-2">
          {paymentMethods.map(({ id, label, icon: Icon }) => {
            const active = method === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                disabled={fullyPaid || pending}
                aria-pressed={active}
                className={cn(
                  "flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
                  active
                    ? "border-brand bg-brand text-white shadow-sm"
                    : "border-line bg-white text-muted hover:bg-lilac"
                )}
              >
                <Icon size={14} strokeWidth={2} />
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-3 shadow-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
          <IndianRupee size={14} className="shrink-0 text-muted" />

          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setError(null);
              setMessage(null);
            }}
            disabled={fullyPaid || pending}
            placeholder={fullyPaid ? "0.00" : amountDue.toString()}
            className="h-full w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70 disabled:cursor-not-allowed"
            aria-label="Payment amount"
          />
        </div>

        {error ? (
          <p className="text-xs font-semibold text-danger">{error}</p>
        ) : null}

        {message ? (
          <p className="text-xs font-semibold text-mint-ink">{message}</p>
        ) : null}

        <Button
          fullWidth
          size="lg"
          onClick={handleSubmit}
          disabled={fullyPaid}
          loading={pending}
          className="font-heading font-bold"
        >
          {pending ? (
            "Recording…"
          ) : fullyPaid ? (
            "Payment Complete"
          ) : (
            <>
              <IndianRupee size={16} strokeWidth={2.5} />
              Submit Payment
            </>
          )}
        </Button>
      </div>
    </SectionCard>
  );
}

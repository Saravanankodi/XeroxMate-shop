"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Banknote,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Smartphone,
  X,
} from "lucide-react";

import Button from "@/components/ui/Button";
import { patchOrder } from "@/lib/orders/client";
import { cn, formatCurrency } from "@/lib/utils";
import type { PaymentMethod } from "@/types/orders";

interface CompleteOrderDialogProps {
  orderId: string;
  customerName: string;
  amountDue: number;
  onClose: () => void;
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

export default function CompleteOrderDialog({
  orderId,
  customerName,
  amountDue,
  onClose,
}: CompleteOrderDialogProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [amount, setAmount] = useState(
    amountDue > 0 ? amountDue.toFixed(2) : ""
  );
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [collected, setCollected] = useState(0);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);

    setDigits((current) => {
      const next = [...current];
      next[index] = digit;
      return next;
    });
    setError(null);

    if (digit && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((current) => {
        const next = [...current];
        next[index - 1] = "";
        return next;
      });
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (event.key === "ArrowRight" && index < 3) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(
    index: number,
    event: React.ClipboardEvent<HTMLInputElement>
  ) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);

    if (!pasted) {
      return;
    }

    event.preventDefault();
    setDigits((current) => {
      const next = [...current];

      for (
        let offset = 0;
        offset < pasted.length && index + offset < 4;
        offset += 1
      ) {
        next[index + offset] = pasted[offset];
      }

      return next;
    });
    setError(null);
    inputRefs.current[Math.min(index + pasted.length, 3)]?.focus();
  }

  async function handleComplete() {
    const otp = digits.join("");

    if (!/^\d{4}$/.test(otp)) {
      setError("Enter a valid 4-digit pickup code.");
      return;
    }

    let payment: { amount: number; method: PaymentMethod } | undefined;

    if (amountDue > 0) {
      const value = Number(amount);

      if (!amount || !Number.isFinite(value) || value <= 0) {
        setError("Enter a valid payment amount.");
        return;
      }

      if (value > amountDue + 0.001) {
        setError("Amount cannot exceed the balance due.");
        return;
      }

      payment = { amount: value, method };
    }

    setPending(true);
    setError(null);

    try {
      await patchOrder(orderId, {
        action: "completeOrder",
        pin: otp,
        ...(payment ? { amount: payment.amount, method: payment.method } : {}),
      });

      setCollected(payment?.amount ?? 0);
      setSuccess(true);
      router.refresh();
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Could not complete the order."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-order-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-5"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lilac text-brand-strong">
              <BadgeCheck size={20} />
            </span>

            <div>
              <h2
                id="complete-order-title"
                className="font-heading text-lg font-bold text-navy"
              >
                Complete Order
              </h2>
              <p className="mt-0.5 text-xs leading-5 text-muted">
                {success
                  ? "Order handed over successfully."
                  : "Collect payment and verify the pickup code."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-muted transition hover:bg-lilac hover:text-navy"
          >
            <X size={18} />
          </button>
        </div>

        {success ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-col items-center gap-2 rounded-xl bg-mint/30 px-4 py-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-mint-ink">
                <CheckCircle2 size={26} />
              </span>
              <p className="font-heading text-lg font-bold text-navy">
                Order Completed
              </p>
              <p className="text-xs text-muted">Handed over to {customerName}.</p>
            </div>

            {collected > 0 ? (
              <div className="flex items-center justify-between rounded-xl bg-lilac px-4 py-3 text-xs">
                <span className="text-muted">Amount collected</span>
                <span className="font-heading text-base font-bold text-navy">
                  {formatCurrency(collected)}
                </span>
              </div>
            ) : null}

            <Button fullWidth onClick={onClose}>
              Done
            </Button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-lilac/60 px-4 py-2.5 text-xs">
              <span className="text-muted">Balance due</span>
              <span className="font-heading text-sm font-bold text-navy">
                {formatCurrency(amountDue)}
              </span>
            </div>

            {amountDue > 0 ? (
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
                        disabled={pending}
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
                    }}
                    disabled={pending}
                    placeholder="0.00"
                    className="h-full w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70 disabled:cursor-not-allowed"
                    aria-label="Payment amount"
                  />
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <p className="text-xs font-medium text-muted">
                Customer pickup code
              </p>

              <div className="flex items-center justify-center gap-2">
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      inputRefs.current[index] = element;
                    }}
                    value={digit}
                    onChange={(event) => updateDigit(index, event.target.value)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onPaste={(event) => handlePaste(index, event)}
                    onFocus={(event) => event.target.select()}
                    maxLength={1}
                    inputMode="numeric"
                    disabled={pending}
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`Pickup code digit ${index + 1}`}
                    className="h-11 w-11 rounded-lg border border-line bg-white text-center font-heading text-lg font-bold text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-70"
                  />
                ))}
              </div>
            </div>

            {error ? (
              <p className="text-xs font-semibold text-danger">{error}</p>
            ) : null}

            <Button
              fullWidth
              size="lg"
              onClick={handleComplete}
              loading={pending}
              className="font-heading font-bold"
            >
              {pending ? "Completing…" : "Complete Order"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

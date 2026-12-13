"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, ShieldCheck } from "lucide-react";

import { patchOrder } from "@/lib/orders/client";
import { cn } from "@/lib/utils";

interface CounterHandoverProps {
  orderId: string;
  customerName: string;
  completed: boolean;
  onCompleted?: () => void;
}

export default function CounterHandover({
  orderId,
  customerName,
  completed,
  onCompleted,
}: CounterHandoverProps) {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [localVerified, setLocalVerified] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const verified = completed || localVerified;
  const locked = verified || pending;
  const firstName = customerName.split(" ")[0];

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);

    setDigits((current) => {
      const next = [...current];
      next[index] = digit;
      return next;
    });
    setError("");

    if (digit && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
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

  function handlePaste(index: number, event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);

    if (!pasted) {
      return;
    }

    event.preventDefault();
    setDigits((current) => {
      const next = [...current];

      for (let offset = 0; offset < pasted.length && index + offset < 4; offset += 1) {
        next[index + offset] = pasted[offset];
      }

      return next;
    });
    setError("");
    inputRefs.current[Math.min(index + pasted.length, 3)]?.focus();
  }

  async function verifyOtp() {
    const otp = digits.join("");

    if (!/^\d{4}$/.test(otp)) {
      setError("Enter a valid 4-digit pickup code.");
      return;
    }

    setPending(true);
    setError("");

    try {
      await patchOrder(orderId, { action: "handover", pin: otp });
      setLocalVerified(true);
      onCompleted?.();
      router.refresh();
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Could not verify the pickup code."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="flex w-full flex-col gap-2 rounded-xl bg-lilac-soft p-2">
      <div className="flex h-4 items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <ShieldCheck
            size={12}
            className="h-[15px] w-3 shrink-0 text-brand-strong"
          />

          <h2 className="whitespace-nowrap font-sans text-xs font-bold leading-4 text-ink">
            Counter Handover
          </h2>
        </div>

        <p
          className={cn(
            "truncate text-right text-[11px] font-semibold leading-3.5",
            error ? "text-danger" : "text-muted"
          )}
          title={error || undefined}
        >
          {error || "Customer OTP Required"}
        </p>
      </div>

      <div
        className={cn(
          "flex h-16 items-center rounded-lg bg-white p-2 transition",
          verified && "bg-mint/30",
          error && "ring-1 ring-danger"
        )}
      >
        <div className="min-w-0 max-sm:flex w-full gap-2 items-center">
          <p className="whitespace-nowrap text-[10px] max-sm:text-xs font-normal leading-5 text-[#757682]">
            VERIFICATION CODE :
          </p>

          <div className="flex-1 flex items-center justify-evenly gap-1.5">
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
                disabled={locked}
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Pickup code digit ${index + 1}`}
                className="h-9 w-9 rounded-lg border border-line bg-white text-center font-heading text-lg font-bold text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-70"
              />
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={verifyOtp}
        disabled={locked}
        className={cn(
          "flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-heading text-sm font-bold leading-5 transition disabled:cursor-not-allowed disabled:opacity-80",
          verified
            ? "bg-mint text-mint-ink"
            : "bg-brand text-[#fefcff] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] hover:bg-brand-strong"
        )}
      >
        {pending ? (
          <Loader2 size={14} className="shrink-0 animate-spin" />
        ) : (
          <Check size={14} className="shrink-0" />
        )}
        {verified
          ? "Verified & Handed Over"
          : pending
            ? "Verifying…"
            : `Verify & Hand Over to ${firstName}`}
      </button>
    </section>
  );
}

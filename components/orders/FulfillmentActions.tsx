"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ListChecks, Loader2 } from "lucide-react";

import Badge from "@/components/ui/Badge";
import SectionCard from "@/components/ui/SectionCard";
import { patchOrder } from "@/lib/orders/client";
import { cn } from "@/lib/utils";
import type { FulfillmentStep } from "@/types/orders";

import CompleteOrderDialog from "./CompleteOrderDialog";

interface FulfillmentActionsProps {
  orderId: string;
  steps: FulfillmentStep[];
  bin: string;
  customerName: string;
  amountDue: number;
}

export default function FulfillmentActions({
  orderId,
  steps,
  bin,
  customerName,
  amountDue,
}: FulfillmentActionsProps) {
  const router = useRouter();
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const doneCount = steps.filter((step) => step.done).length;

  async function advance(index: number) {
    setPending(index);
    setError(null);

    try {
      await patchOrder(orderId, { action: "advanceFulfillment", step: index });
      router.refresh();
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Could not update fulfillment."
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <>
      <SectionCard
        icon={ListChecks}
        title="Fulfillment Actions"
        badge={bin ? <Badge tone="info">Bin #{bin}</Badge> : undefined}
      >
        <div className="space-y-1.5">
          {steps.map((step, index) => {
            const done = step.done;
            const isFinalStep = index === steps.length - 1;
            const isNext = !done && index === doneCount;
            const awaitingHandover = isNext && isFinalStep;
            const interactive = isNext && !isFinalStep;
            const disabled = done || !interactive || pending !== null;

            return (
              <label
                key={step.label}
                onClick={
                  awaitingHandover && pending === null
                    ? () => setDialogOpen(true)
                    : undefined
                }
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition",
                  done
                    ? "bg-lilac"
                    : isNext
                      ? "bg-lilac/60 hover:bg-lilac"
                      : "bg-lilac/30",
                  interactive || awaitingHandover ? "cursor-pointer" : "cursor-default"
                )}
              >
                <span className="flex items-center gap-2 text-xs 2xl:text-sm font-medium text-muted">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-navy">
                    {index + 1}
                  </span>

                  <span className="flex flex-col">
                    <span>{step.label}</span>

                    {step.time ? (
                      <span className="text-[10px] font-normal text-muted/80">
                        {step.time}
                      </span>
                    ) : null}
                  </span>
                </span>

                <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                  {pending === index ? (
                    <Loader2 size={16} className="animate-spin text-brand" />
                  ) : awaitingHandover ? (
                    <span className="rounded-md bg-brand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      Complete
                    </span>
                  ) : (
                    <>
                      <input
                        type="checkbox"
                        checked={done}
                        disabled={disabled}
                        aria-label={step.label}
                        onChange={() => {
                          if (interactive) {
                            void advance(index);
                          }
                        }}
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-[#c9cde3] bg-white transition checked:border-brand checked:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed"
                      />

                      <Check
                        size={14}
                        className="pointer-events-none absolute text-white opacity-0 transition peer-checked:opacity-100"
                      />
                    </>
                  )}
                </span>
              </label>
            );
          })}
        </div>

        {error ? (
          <p className="mt-2 text-xs font-semibold text-danger">{error}</p>
        ) : null}
      </SectionCard>

      {dialogOpen ? (
        <CompleteOrderDialog
          orderId={orderId}
          customerName={customerName}
          amountDue={amountDue}
          onClose={() => setDialogOpen(false)}
        />
      ) : null}
    </>
  );
}

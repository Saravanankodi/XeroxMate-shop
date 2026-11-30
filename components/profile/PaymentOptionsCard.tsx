import { CreditCard, Info } from "lucide-react";

import Badge from "@/components/ui/Badge";
import CardHeader from "./CardHeader";
import ToggleRow from "./ToggleRow";
import type { PaymentOptions } from "./types";

interface PaymentOptionsCardProps {
  value: PaymentOptions;
  advancePercent: number;
  onChange: (value: PaymentOptions) => void;
  onAdvancePercentChange: (value: number) => void;
}

export default function PaymentOptionsCard({
  value,
  advancePercent,
  onChange,
  onAdvancePercentChange,
}: PaymentOptionsCardProps) {
  const toggle = (key: keyof PaymentOptions) => {
    onChange({ ...value, [key]: !value[key] });
  };

  return (
    <section className="dashboard-card p-3 sm:p-6">
      <CardHeader
        icon={CreditCard}
        title="Payment Options"
        subtitle="Select at least one payment method."
        badge={
          <Badge tone="danger" className="text-[11px] leading-3.5">
            Required for Setup
          </Badge>
        }
        bordered
      />

      <div>
        <ToggleRow
          title="Pay full amount online"
          checked={value.fullOnline}
          onChange={() => toggle("fullOnline")}
        />

        <ToggleRow
          title="Pay advance online"
          checked={value.advanceOnline}
          onChange={() => toggle("advanceOnline")}
          className="border-t border-info-soft/60"
        />

        <ToggleRow
          title="Pay at pickup"
          bold
          checked={value.pickup}
          onChange={() => toggle("pickup")}
          className="border-t border-info-soft/60"
        />

        <ToggleRow
          title="Cash on delivery"
          checked={value.cod}
          onChange={() => toggle("cod")}
          className="border-t border-info-soft/60"
        />
      </div>

      <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-lilac p-2">
        <Info size={15} className="mt-0.5 shrink-0 text-brand-strong" />
        <p className="text-[11px] font-semibold leading-3.5 text-muted">
          When “Pay advance online” is on, customers pay this percentage up
          front and the rest at the shop.
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <label
          htmlFor="advance-percent"
          className="block font-heading text-xs font-semibold leading-4 text-ink"
        >
          Advance amount (% of order total)
        </label>
        <input
          id="advance-percent"
          name="advancePercent"
          type="number"
          required
          min={0}
          max={100}
          value={advancePercent}
          onChange={(event) =>
            onAdvancePercentChange(Number(event.target.value))
          }
          className="h-9 w-32 rounded-lg bg-lilac px-4 text-sm text-ink shadow-sm outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>
    </section>
  );
}

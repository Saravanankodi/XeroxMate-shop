import { Loader2, Save } from "lucide-react";

import MobilePageHeader from "@/components/layout/MobilePageHeader";
import PricingCard from "./PricingCard";

interface PricingHeaderProps {
  onSave: () => void;
  saving?: boolean;
}

export default function PricingHeader({
  onSave,
  saving = false,
}: PricingHeaderProps) {
  return (
    <>
      <MobilePageHeader title="Print Services & Pricing" />

      <PricingCard className="p-2 sm:p-4">
        <div className=" flex items-center justify-between">
          <div className="sm:space-y-2">
            <div className="flex gap-3 items-center">
              <h1 className="hidden font-heading text-[26px] font-bold leading-8.5 tracking-[-0.75px] text-navy sm:text-[30px] sm:leading-9.5 lg:block">
                Print Services & Pricing Engine
              </h1>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-lilac-soft px-3 py-1 text-xs font-semibold leading-3.5 text-navy">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 rounded-full bg-brand opacity-75" />
                  <span className="relative h-2 w-2 rounded-full bg-brand-strong" />
                </span>
                Real-time Sync <span className="hidden sm:block">Active</span>
              </span>
            </div>
            <p className="hidden sm:block text-sm font-normal max-w-2xl leading-[23px] text-muted">
              Configure paper inventory, single/duplex sheet rates, color
              halftones, and post-print finishing. Changes sync in real-time
              (&lt; 2s) with student web & mobile apps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSave}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-navy px-5 font-heading text-sm font-semibold leading-5 text-white shadow-md transition hover:bg-navy/90"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </PricingCard>
    </>
  );
}

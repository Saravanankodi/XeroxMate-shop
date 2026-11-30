import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import WalletCard from "./WalletCard";
import type { WithdrawalRecord, WithdrawalStatusTone } from "./types";

interface WithdrawalItemProps {
  withdrawal: WithdrawalRecord;
  onCancel?: (withdrawal: WithdrawalRecord) => void;
}

const statusIcons: Record<WithdrawalStatusTone, LucideIcon> = {
  pending: Clock,
  processing: ArrowUpRight,
  completed: CheckCircle2,
  rejected: XCircle,
  cancelled: XCircle,
};

const statusToneClasses: Record<WithdrawalStatusTone, string> = {
  pending: "bg-info-soft text-navy",
  processing: "bg-[#D7E3FF] text-[#001B3F]",
  completed: "bg-mint text-mint-ink",
  rejected: "bg-danger-soft text-danger-ink",
  cancelled: "bg-danger-soft text-danger-ink",
};

const amountToneClasses: Record<WithdrawalStatusTone, string> = {
  pending: "text-navy",
  processing: "text-navy",
  completed: "text-success",
  rejected: "text-danger",
  cancelled: "text-danger",
};

export default function TransactionItem({
  withdrawal,
  onCancel,
}: WithdrawalItemProps) {
  const Icon = statusIcons[withdrawal.statusTone];

  const amountLabel =
    withdrawal.statusTone === "completed"
      ? "Settled Amount"
      : withdrawal.statusTone === "rejected" ||
          withdrawal.statusTone === "cancelled"
        ? "Returned to Balance"
        : "Requested Amount";

  return (
    <WalletCard className="flex max-sm:rounded-xl flex-col gap-4 p-4 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <span
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lilac max-sm:rounded-xl",
            withdrawal.statusTone === "completed"
              ? "text-success"
              : "text-brand-strong"
          )}
        >
          <Icon size={21} />
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <h3 className="font-heading text-base font-bold leading-[22px] text-ink">
              {withdrawal.title}
            </h3>

            <span className="font-heading text-xs font-bold leading-4 text-brand-strong">
              {withdrawal.reference}
            </span>

            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-semibold leading-3.5",
                statusToneClasses[withdrawal.statusTone]
              )}
            >
              {withdrawal.status}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-4 text-muted">
            <span className="font-medium text-ink">
              {withdrawal.destination}
            </span>
            <span className="text-[#C5C5D3]">•</span>
            <span>{withdrawal.account}</span>
            <span className="text-[#C5C5D3]">•</span>
            <span>{withdrawal.requestedAt}</span>
          </div>

          {withdrawal.note ? (
            <p className="mt-1 text-xs leading-4 text-muted">
              {withdrawal.note}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end sm:gap-6 max-sm:w-full max-sm:flex-wrap max-sm:justify-center max-sm:rounded-xl max-sm:bg-lilac max-sm:px-3 max-sm:py-2">
        {withdrawal.kind === "request" ? (
          <button
            type="button"
            onClick={() => onCancel?.(withdrawal)}
            className="inline-flex h-8 items-center rounded-lg border border-line bg-white px-3 font-heading text-xs font-semibold text-danger transition hover:bg-danger-soft"
          >
            Cancel
          </button>
        ) : null}
        <div className="flex-1 text-right">
          <p
            className={cn(
              "font-heading text-lg font-bold leading-6 max-sm:text-2xl max-sm:leading-9",
              amountToneClasses[withdrawal.statusTone]
            )}
          >
            ₹{withdrawal.amount}
          </p>
          <p className="text-[11px] font-semibold leading-3.5 text-muted">
            {amountLabel}
          </p>
        </div>

        {/* <button
          type="button"
          aria-label={`View withdrawal ${withdrawal.reference}`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lilac text-ink transition hover:bg-lilac-soft"
        >
          <ChevronRight size={16} />
        </button> */}
      </div>
    </WalletCard>
  );
}

"use client";

import {
  ArrowUpRight,
  Download,
  Menu,
} from "lucide-react";
import { useCallback, useState } from "react";

import { useMobileNav } from "@/components/layout/MobileNavContext";
import type { WalletOverview } from "@/types/wallet";
import WithdrawalDialog from "./WithdrawalDialog";

interface Props {
  overview: WalletOverview | null;
  onWithdrawalCreated: () => void | Promise<void>;
}

export default function WalletHeader({ overview, onWithdrawalCreated }: Props) {
  const { openSidebar } = useMobileNav();
  const [isWithdrawalOpen, setIsWithdrawalOpen] = useState(false);
  const closeWithdrawal = useCallback(() => {
    setIsWithdrawalOpen(false);
  }, []);

  return (
    <>
      <header className="flex items-center justify-between gap-2 lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={openSidebar}
            aria-label="Open navigation"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-navy shadow-sm"
          >
            <Menu size={20} />
          </button>

          <h1 className="min-w-0 truncate font-heading text-2xl font-bold leading-8 text-navy sm:text-2xl sm:leading-9">
            Wallet & Settlements
          </h1>
        </div>
      </header>

      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="hidden sm:block max-w-125.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="hidden font-heading text-[28px] font-bold leading-[34px] tracking-[-0.9px] text-ink sm:text-4xl sm:leading-[44px] lg:block">
              Wallet & Settlements
            </h1>

            <span className="inline-flex items-center rounded-full bg-[#D7E3FF] px-2.5 py-0.5 text-xs font-bold leading-[14px] tracking-[-0.9px] text-[#001B3F] lg:inline-flex">
              Live Payout Node
            </span>
          </div>

          <p className="mt-1.5 text-sm leading-5 text-muted">
            Track your real-time earnings, manage destination bank
            accounts, inspect micro-transaction audits, and withdraw
            your available balance instantly.
          </p>
        </div>

        <div className="flex max-sm:w-full shrink-0 flex-col gap-2 2xl:w-[419px]">
          <div className="flex items-center gap-2 2xl:justify-between">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-white px-4 font-heading text-xs sm:text-sm font-semibold leading-[14px] text-ink shadow-sm transition hover:bg-lilac"
            >
              <Download size={14} className="text-brand-strong" />
              Download Report
            </button>
            <button
              type="button"
              onClick={() => setIsWithdrawalOpen(true)}
              disabled={!overview?.payoutAccount}
              className="inline-flex h-9 w-fit items-center gap-1 rounded-xl bg-brand px-4 font-heading text-xs sm:text-base font-semibold leading-4 text-white shadow-md transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ArrowUpRight size={14} />
              Request Withdrawal
            </button>
          </div>
        </div>

        <WithdrawalDialog
          open={isWithdrawalOpen}
          onClose={closeWithdrawal}
          overview={overview}
          onCreated={onWithdrawalCreated}
        />
      </header>
    </>
  );
}

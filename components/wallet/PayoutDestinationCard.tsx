import Link from "next/link";
import {
  BadgeCheck,
  Landmark,
  Settings2,
} from "lucide-react";

import type { WalletPayoutAccount } from "@/types/wallet";
import WalletCard from "./WalletCard";

interface Props {
  account: WalletPayoutAccount | null;
  loading: boolean;
}

export default function PayoutDestinationCard({ account, loading }: Props) {
  return (
    <WalletCard className="flex max-sm:rounded-xl flex-col gap-3 p-3 sm:gap-6 sm:p-4 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D7E3FF] text-navy max-sm:h-12 max-sm:w-12 max-sm:rounded-xl">
          <Landmark size={27} />
        </span>

        <div className="min-w-0">
          {loading ? (
            <p className="text-sm text-muted">Loading payout account...</p>
          ) : account ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="font-heading text-lg font-bold leading-6 text-ink">
                  {account.bankName}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-info-soft px-2 py-0.5 text-xs font-semibold leading-3.5 text-navy">
                  <BadgeCheck size={12} className="text-success" />
                  Primary Payout Account
                </span>
              </div>

              <div className="mt-1 space-y-0.5">
                <p className="flex flex-wrap items-center gap-x-2 text-sm leading-5 text-ink">
                  <span className="font-semibold">{account.accountNumberMasked}</span>
                  <span className="text-[#C5C5D3]">•</span>
                  <span className="text-muted">IFSC:</span>
                  <span className="font-medium">{account.ifsc}</span>
                </p>

                <p className="text-sm leading-5 text-muted">
                  Holder: {account.accountHolder}
                  {account.branch ? ` • ${account.branch}` : ""}
                </p>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-heading text-lg font-bold leading-6 text-ink">
                No payout account
              </h2>
              <p className="mt-1 text-sm leading-5 text-muted">
                Add a bank account to request withdrawals.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/profile"
          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-navy px-4 font-heading text-xs font-semibold leading-4 text-white transition hover:bg-navy-deep"
        >
          <Settings2 size={12} />
          Manage Account
        </Link>
      </div>
    </WalletCard>
  );
}

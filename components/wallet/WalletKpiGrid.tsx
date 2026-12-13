import {
  CheckCircle2,
  Clock,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { formatCurrency } from "@/lib/utils";
import type { WalletOverview } from "@/types/wallet";
import WalletMetricCard from "./WalletMetricCard";

interface Props {
  overview: WalletOverview | null;
  loading: boolean;
}

function value(v: number | undefined, loading: boolean) {
  if (loading && v === undefined) return "—";
  return formatCurrency(v ?? 0);
}

export default function WalletKpiGrid({ overview, loading }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
      <WalletMetricCard
        label="Total Earned"
        value={value(overview?.totalEarned, loading)}
        icon={TrendingUp}
        footerLabel="Last 7 Days"
        footerValue={`${overview?.last7DaysOrders ?? 0} orders`}
      />

      <WalletMetricCard
        label="Pending Requests"
        value={value(overview?.pendingAmount, loading)}
        icon={Clock}
        iconTone="brand"
        footerLabel="Awaiting approval"
        footerValue={`${overview?.pendingCount ?? 0} requests`}
        footerValueClassName="text-brand-strong"
      />

      <WalletMetricCard
        label="Available Balance"
        value={value(overview?.availableBalance, loading)}
        icon={Wallet}
        highlighted
        footerLabel="Min Withdrawal"
        footerValue={`${formatCurrency(overview?.minWithdrawal ?? 1)} (No lockin)`}
        footerValueClassName="text-white"
      />

      <WalletMetricCard
        label="Orders Credited"
        value={`${overview?.ordersCredited ?? 0} Orders`}
        icon={CheckCircle2}
        iconTone="success"
        footerLabel="Average Ticket Size"
        footerValue={`${formatCurrency(overview?.averageOrderValue ?? 0)} / order`}
      />
    </div>
  );
}

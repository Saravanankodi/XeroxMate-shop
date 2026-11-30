import LedgerSection from "./LedgerSection";
import PayoutDestinationCard from "./PayoutDestinationCard";
import SettlementStrip from "./SettlementStrip";
import WalletHeader from "./WalletHeader";
import WalletKpiGrid from "./WalletKpiGrid";
import {
  withdrawalHistory,
  withdrawalRequests,
} from "./wallet-data";

export default function WalletPage() {
  return (
    <div className="mx-auto w-full max-w-360 space-y-3 p-3 sm:space-y-6 sm:p-6">
      <WalletHeader />
      {/* <SettlementStrip /> */}
      <WalletKpiGrid />
      <PayoutDestinationCard />
      <LedgerSection
        requests={withdrawalRequests}
        history={withdrawalHistory}
      />
    </div>
  );
}

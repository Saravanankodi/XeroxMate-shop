"use client";

import { useCallback, useEffect, useState } from "react";

import type { WalletOverview, WithdrawalRecord, WithdrawalTabId } from "@/types/wallet";

import LedgerSection from "./LedgerSection";
import PayoutDestinationCard from "./PayoutDestinationCard";
import WalletHeader from "./WalletHeader";
import WalletKpiGrid from "./WalletKpiGrid";

export default function WalletPage() {
  const [overview, setOverview] = useState<WalletOverview | null>(null);
  const [tab, setTab] = useState<WithdrawalTabId>("request");
  const [records, setRecords] = useState<WithdrawalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/wallet/overview", { cache: "no-store" });
    const data = (await res.json()) as WalletOverview & { error?: string };
    if (!res.ok) throw new Error(data.error ?? "Could not load wallet.");
    setOverview(data);
  }, []);

  const loadWithdrawals = useCallback(async (nextTab: WithdrawalTabId) => {
    const res = await fetch(`/api/wallet/withdrawals?tab=${nextTab}`, { cache: "no-store" });
    const data = (await res.json()) as { withdrawals?: WithdrawalRecord[]; error?: string };
    if (!res.ok) throw new Error(data.error ?? "Could not load withdrawals.");
    setRecords(data.withdrawals ?? []);
  }, []);

  const refresh = useCallback(async (nextTab: WithdrawalTabId) => {
    setError("");
    try {
      await Promise.all([loadOverview(), loadWithdrawals(nextTab)]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load wallet.");
    }
  }, [loadOverview, loadWithdrawals]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [overviewRes, withdrawalsRes] = await Promise.all([
          fetch("/api/wallet/overview", { cache: "no-store" }),
          fetch("/api/wallet/withdrawals?tab=request", { cache: "no-store" }),
        ]);
        const overviewData = (await overviewRes.json()) as WalletOverview & { error?: string };
        const withdrawalsData = (await withdrawalsRes.json()) as { withdrawals?: WithdrawalRecord[]; error?: string };
        if (!overviewRes.ok) throw new Error(overviewData.error ?? "Could not load wallet.");
        if (!withdrawalsRes.ok) throw new Error(withdrawalsData.error ?? "Could not load withdrawals.");
        if (!active) return;
        setOverview(overviewData);
        setRecords(withdrawalsData.withdrawals ?? []);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load wallet.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleTabChange = async (nextTab: WithdrawalTabId) => {
    setTab(nextTab);
    setError("");
    try {
      await loadWithdrawals(nextTab);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load withdrawals.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-360 space-y-3 p-3 sm:space-y-6 sm:p-6">
      <WalletHeader overview={overview} onWithdrawalCreated={() => refresh(tab)} />
      <WalletKpiGrid overview={overview} loading={loading} />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <PayoutDestinationCard account={overview?.payoutAccount ?? null} loading={loading} />
      <LedgerSection
        tab={tab}
        records={records}
        loading={loading}
        onTabChange={handleTabChange}
        onCancelled={() => refresh(tab)}
      />
    </div>
  );
}

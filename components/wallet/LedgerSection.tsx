"use client";

import { useMemo, useState } from "react";
import { Wallet } from "lucide-react";

import LedgerControls from "./LedgerControls";
import type { LedgerTab } from "./LedgerTabs";
import LedgerSummary from "./LedgerSummary";
import TransactionItem from "./TransactionItem";
import type { WithdrawalRecord, WithdrawalTabId } from "./types";

interface LedgerSectionProps {
  tab: WithdrawalTabId;
  records: WithdrawalRecord[];
  loading: boolean;
  onTabChange: (tab: WithdrawalTabId) => void;
  onCancelled: () => void | Promise<void>;
}

function LedgerEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white p-6 text-center sm:min-h-50 sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lilac text-brand-strong">
        <Wallet size={22} />
      </span>
      <h3 className="mt-3 font-heading text-base font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-4 text-muted">{description}</p>
    </div>
  );
}

export default function LedgerSection({
  tab,
  records,
  loading,
  onTabChange,
  onCancelled,
}: LedgerSectionProps) {
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const query = search.trim().toLowerCase();

  const filteredRecords = useMemo(() => {
    if (!query) return records;
    return records.filter((record) =>
      [
        record.reference,
        record.destination.bankName,
        record.destination.accountNumberMasked,
        record.status,
        record.note ?? "",
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [query, records]);

  const volume = filteredRecords.reduce((total, record) => total + record.amount, 0);

  async function cancelRequest(withdrawal: WithdrawalRecord) {
    setBusyId(withdrawal.id);
    setError("");
    try {
      const res = await fetch(`/api/wallet/withdrawals/${withdrawal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not cancel request.");
      await onCancelled();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not cancel request.");
    } finally {
      setBusyId(null);
    }
  }

  const tabs: LedgerTab[] = [
    { id: "request", label: "Withdrawal Requests", count: tab === "request" ? records.length : undefined },
    { id: "history", label: "Withdrawal History", count: tab === "history" ? records.length : undefined },
  ];

  function exportWithdrawals() {
    const headers = ["Reference", "Status", "Destination", "Account", "Requested At", "Note", "Amount"];
    const rows = filteredRecords.map((record) => [
      record.reference,
      record.status,
      record.destination.bankName,
      record.destination.accountNumberMasked,
      record.requestedAt ? new Date(record.requestedAt).toLocaleString("en-IN") : "",
      record.note ?? "",
      record.amount.toFixed(2),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wallet-${tab}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const emptyState =
    tab === "request"
      ? {
          title: loading ? "Loading requests..." : "No withdrawal requests",
          description: "Pending and processing payout requests will appear here.",
        }
      : {
          title: loading ? "Loading history..." : "No withdrawal history",
          description: "Completed, rejected, and cancelled payouts will appear here.",
        };

  return (
    <section className="space-y-4">
      <LedgerControls
        tabs={tabs}
        activeTab={tab}
        onTabChange={onTabChange}
        search={search}
        onSearchChange={setSearch}
      />
      {error ? <p className="text-xs text-danger">{error}</p> : null}

      {filteredRecords.length > 0 ? (
        <>
          <div className="space-y-2">
            {filteredRecords.map((record) => (
              <TransactionItem
                key={record.id}
                withdrawal={record}
                onCancel={cancelRequest}
                cancelling={busyId === record.id}
              />
            ))}
          </div>

          <LedgerSummary
            visibleCount={filteredRecords.length}
            totalCount={records.length}
            volumeLabel={tab === "request" ? "Requested Volume" : "Settled Volume"}
            volume={volume}
            onExport={exportWithdrawals}
          />
        </>
      ) : (
        <LedgerEmptyState {...emptyState} />
      )}
    </section>
  );
}

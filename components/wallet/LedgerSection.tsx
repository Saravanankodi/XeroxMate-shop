"use client";

import { useMemo, useState } from "react";
import { Wallet } from "lucide-react";

import LedgerControls from "./LedgerControls";
import type { LedgerTab } from "./LedgerTabs";
import LedgerSummary from "./LedgerSummary";
import TransactionItem from "./TransactionItem";
import type {
  LedgerTabId,
  WithdrawalRecord,
} from "./types";

interface LedgerSectionProps {
  requests: WithdrawalRecord[];
  history: WithdrawalRecord[];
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
      <h3 className="mt-3 font-heading text-base font-bold text-ink">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-4 text-muted">
        {description}
      </p>
    </div>
  );
}

export default function LedgerSection({
  requests,
  history,
}: LedgerSectionProps) {
  const [activeTab, setActiveTab] =
    useState<LedgerTabId>("request");
  const [search, setSearch] = useState("");
  const [requestItems, setRequestItems] = useState(requests);
  const [historyItems, setHistoryItems] = useState(history);

  const query = search.trim().toLowerCase();

  function cancelRequest(withdrawal: WithdrawalRecord) {
    setRequestItems((current) =>
      current.filter((item) => item.id !== withdrawal.id)
    );
    setHistoryItems((current) => [
      {
        ...withdrawal,
        kind: "history",
        title: "Withdrawal Cancelled",
        status: "Cancelled",
        statusTone: "cancelled",
        note: "Cancelled before payout; amount returned to balance",
      },
      ...current,
    ]);
  }

  const tabs: LedgerTab[] = [
    {
      id: "request",
      label: "Withdrawal Requests",
      count: requestItems.length,
    },
    {
      id: "history",
      label: "Withdrawal History",
      count: historyItems.length,
    },
  ];

  const records =
    activeTab === "request" ? requestItems : historyItems;

  const filteredRecords = useMemo(() => {
    if (!query) {
      return records;
    }

    return records.filter((record) =>
      [
        record.reference,
        record.title,
        record.destination,
        record.account,
        record.status,
        record.note ?? "",
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [query, records]);

  const volume = filteredRecords.reduce(
    (total, record) => total + Number(record.amount),
    0
  );

  function exportWithdrawals() {
    const headers = [
      "Reference",
      "Title",
      "Status",
      "Destination",
      "Account",
      "Requested At",
      "Note",
      "Amount",
    ];

    const rows = filteredRecords.map((record) => [
      record.reference,
      record.title,
      record.status,
      record.destination,
      record.account,
      record.requestedAt,
      record.note ?? "",
      record.amount,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "wallet-withdrawals.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  const emptyState =
    activeTab === "request"
      ? {
          title: "No matching withdrawal requests",
          description:
            "Try another reference, destination account, or status.",
        }
      : {
          title: "No withdrawal history yet",
          description:
            "Completed and rejected payouts will appear here.",
        };

  return (
    <section className="space-y-4">
      <LedgerControls
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        search={search}
        onSearchChange={setSearch}
      />

      {filteredRecords.length > 0 ? (
        <>
          <div className="space-y-2">
            {filteredRecords.map((record) => (
              <TransactionItem
                key={record.id}
                withdrawal={record}
                onCancel={cancelRequest}
              />
            ))}
          </div>

          <LedgerSummary
            visibleCount={filteredRecords.length}
            totalCount={records.length}
            volumeLabel={
              activeTab === "request"
                ? "Requested Volume"
                : "Settled Volume"
            }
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

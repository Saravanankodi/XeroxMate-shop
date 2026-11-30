import type { WithdrawalRecord } from "./types";

export const withdrawalRequests: WithdrawalRecord[] = [
  {
    id: "wd-req-1041",
    kind: "request",
    title: "Withdrawal Request",
    reference: "WD-20261011-1041",
    amount: "2.00",
    status: "Pending Review",
    statusTone: "pending",
    destination: "City Union Bank (CIUB)",
    account: "CIUB•••••••• 3009",
    requestedAt: "11 Oct 2026, 06:24 PM",
    note: "Weekly counter settlement batch",
  },
  {
    id: "wd-req-1040",
    kind: "request",
    title: "Withdrawal Request",
    reference: "WD-20261011-1040",
    amount: "0.50",
    status: "Processing",
    statusTone: "processing",
    destination: "City Union Bank (CIUB)",
    account: "CIUB•••••••• 3009",
    requestedAt: "11 Oct 2026, 09:42 AM",
    note: "UPI gateway balance transfer",
  },
];

export const withdrawalHistory: WithdrawalRecord[] = [
  {
    id: "wd-hist-1039",
    kind: "history",
    title: "Withdrawal Completed",
    reference: "WD-20261007-1039",
    amount: "1.00",
    status: "Completed",
    statusTone: "completed",
    destination: "City Union Bank (CIUB)",
    account: "CIUB•••••••• 3009",
    requestedAt: "07 Oct 2026, 12:15 PM",
    note: "IMPS reference 412900338471",
  },
  {
    id: "wd-hist-1038",
    kind: "history",
    title: "Withdrawal Rejected",
    reference: "WD-20261006-1038",
    amount: "1.25",
    status: "Rejected",
    statusTone: "rejected",
    destination: "City Union Bank (CIUB)",
    account: "CIUB•••••••• 3009",
    requestedAt: "06 Oct 2026, 04:38 PM",
    note: "Penny drop verification was incomplete",
  },
];

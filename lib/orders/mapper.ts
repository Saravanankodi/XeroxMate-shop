import { getInitials } from "@/lib/utils";
import type {
  FirestoreOrder,
  FirestoreOrderDocument,
  FirestorePrintSettings,
  FirestorePrinting,
  TimestampLike,
} from "@/types/order-firestore";
import type {
  CustomerProfile,
  OrderBilling,
  OrderDetails,
  OrderDocument,
  OrderDocumentDetail,
  PrintSpec,
  QueueOrder,
  WorkflowStage,
} from "@/types/orders";

import { FULFILLMENT_LABELS, WORKFLOW_STAGES } from "./constants";
import { statusToStep, toOrderStatus } from "./status";

const PENDING = "Pending";

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function toMillis(
  value: TimestampLike | number | string | null | undefined
): number {
  if (value == null) {
    return 0;
  }

  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  if (typeof value.toMillis === "function") {
    return value.toMillis();
  }

  const seconds = value.seconds ?? value._seconds ?? 0;
  const nanos = value.nanoseconds ?? value._nanoseconds ?? 0;

  return seconds * 1000 + Math.floor(nanos / 1_000_000);
}

export function formatRelative(timestamp: number, now = Date.now()): string {
  if (!timestamp) {
    return "just now";
  }

  const minutes = Math.floor(Math.max(0, now - timestamp) / 60000);

  if (minutes < 1) {
    return "just now";
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  return days === 1 ? "1 day ago" : `${days} days ago`;
}

export function formatDateTime(timestamp: number): string {
  if (!timestamp) {
    return PENDING;
  }

  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 KB";
  }

  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function fileKind(fileType: string): string {
  if (!fileType) {
    return "FILE";
  }

  if (fileType === "application/pdf") {
    return "PDF";
  }

  const [, subtype = ""] = fileType.split("/");

  return subtype ? subtype.toUpperCase() : "FILE";
}

function fulfillmentLabel(mode: string): string {
  return mode === "delivery" ? "Home Delivery" : "Counter Pickup";
}

export function buildPrintSpecs(
  document: FirestoreOrderDocument,
  fulfillmentMode?: string
): PrintSpec[] {
  const settings = (document.settings ?? {}) as Partial<FirestorePrintSettings>;
  const printing = (document.printing ?? {}) as Partial<FirestorePrinting>;
  const pages = asNumber(document.pageCount, printing.totalPages ?? 0);

  return [
    {
      label: "Paper",
      value: asText(settings.paper, asText(printing.paperSize, "A4 Paper")),
    },
    {
      label: "Print type",
      value: asText(settings.color, "Black & White"),
    },
    {
      label: "Sides",
      value: asText(settings.sides, asText(printing.sides, "Front only")),
    },
    {
      label: "Orientation",
      value: asText(settings.orientation, asText(printing.orientation, "Portrait")),
    },
    {
      label: "Copies",
      value: String(asNumber(settings.quantity, asNumber(printing.copies, 1))),
    },
    {
      label: "Pages",
      value: `All pages (${pages} Total ${pages === 1 ? "Page" : "Pages"})`,
    },
    {
      label: "Page layout",
      value: asText(settings.layout, "1 Page / Sheet"),
    },
    {
      label: "Binding",
      value: asText(settings.binding, "No binding"),
    },
    {
      label: "Extras",
      value: asText(settings.finishing, "No extra service"),
    },
    {
      label: "Delivery option",
      value: fulfillmentLabel(fulfillmentMode ?? "pickup"),
    },
  ];
}

export function mapOrderDocument(
  id: string,
  raw: FirestoreOrderDocument,
  fulfillmentMode?: string
): OrderDocumentDetail {
  const settings = (raw.settings ?? {}) as Partial<FirestorePrintSettings>;
  const printing = (raw.printing ?? {}) as Partial<FirestorePrinting>;

  const document: OrderDocument = {
    id,
    fileName: asText(raw.fileName, "Document"),
    fileKey: asText(raw.fileKey) || undefined,
    kind: fileKind(raw.fileType),
    sheets: asNumber(printing.totalSheets),
    pages: asNumber(raw.pageCount, printing.totalPages ?? 0),
    size: formatFileSize(asNumber(raw.fileSize)),
    specs: [
      `${asNumber(settings.quantity, asNumber(printing.copies, 1))} Copy`,
      `${asNumber(raw.pageCount)} Pages`,
      asText(settings.color, "Black & White"),
      asText(settings.sides, "Front only"),
      asText(settings.paper, "A4 Paper"),
    ],
    unitPrice: asNumber(printing.pricePerSheet),
    lineTotal: asNumber(raw.printCost, asNumber(printing.totalCost)),
  };

  return { document, specs: buildPrintSpecs(raw, fulfillmentMode) };
}

export function mapOrderListItem(id: string, raw: FirestoreOrder): QueueOrder {
  const createdAt = toMillis(raw.createdAt);
  const customerName = asText(raw.customer?.name);
  const phone = asText(raw.customer?.phone) || asText(raw.shop?.contactPhone);
  const balanceDue = asNumber(raw.balanceDue);

 return {
  id,
  orderCode: asText(raw.orderCode, id),
  status: toOrderStatus(raw.orderStatus),
  placedAgo: formatRelative(createdAt),
  mode: fulfillmentLabel(asText(raw.fulfillmentMode, "pickup")),
  customer: customerName,
  customerName,
  phone,
  amount: asNumber(raw.totalAmount),
  paidAmount: asNumber(raw.amountPaid),
  balanceDue,
  unpaid: balanceDue > 0,
  documentCount: asNumber(raw.documentCount),
  createdAt,
};
}

function buildCustomer(raw: FirestoreOrder): CustomerProfile {
  const name = asText(raw.customer?.name, "Customer");

  return {
    name,
    initials: getInitials(name) || "CU",
    phone: asText(raw.customer?.phone),
    address: asText(raw.deliveryAddress) || asText(raw.shop?.address),
    passcode: asText(raw.pickupPin),
  };
}

function buildBilling(raw: FirestoreOrder): OrderBilling {
  const pricing = raw.pricing ?? ({} as FirestoreOrder["pricing"]);
  const printingCost = asNumber(pricing.printingCost);

  const lines = [
    { label: "Printing", amount: printingCost },
    { label: "Delivery fee", amount: asNumber(pricing.deliveryFee) },
    { label: "Wrapper fee", amount: asNumber(pricing.wrapperFee) },
    { label: "Platform fee", amount: asNumber(pricing.platformFee) },
    { label: "Discount", amount: -asNumber(pricing.discount) },
  ].filter((line) => line.amount !== 0 || line.label === "Printing");

  const balanceDue = asNumber(raw.balanceDue);

  return {
    lines,
    total: asNumber(raw.totalAmount, asNumber(pricing.totalAmount)),
    balanceDue,
    paidInCash: balanceDue <= 0 || raw.paymentStatus === "paid",
  };
}

export function resolveFulfillmentStep(raw: FirestoreOrder): number {
  if (
    typeof raw.fulfillmentStep === "number" &&
    Number.isFinite(raw.fulfillmentStep)
  ) {
    return Math.min(
      WORKFLOW_STAGES.length,
      Math.max(0, Math.round(raw.fulfillmentStep))
    );
  }

  return statusToStep(toOrderStatus(raw.orderStatus));
}

function stepTimestamps(raw: FirestoreOrder): number[] {
  const timestamps = raw.fulfillmentTimestamps ?? {};

  return WORKFLOW_STAGES.map((_, index) => toMillis(timestamps[String(index)]));
}

function buildWorkflow(
  status: OrderDetails["statusLabel"],
  step: number,
  timestamps: number[],
  createdMs: number,
  updatedMs: number
): WorkflowStage[] {
  if (status === "Rejected") {
    return WORKFLOW_STAGES.map((title) => ({
      title,
      time: PENDING,
      state: "pending",
    }));
  }

  return WORKFLOW_STAGES.map((title, index) => {
    const state: WorkflowStage["state"] =
      index < step ? "done" : index === step ? "current" : "pending";

    let time = PENDING;

    if (index < step) {
      time = formatDateTime(
        timestamps[index] || (index === 0 ? createdMs : updatedMs || createdMs)
      );
    } else if (index === step) {
      time = formatDateTime(updatedMs || createdMs);
    }

    return { title, time, state };
  });
}

function paidLabel(raw: FirestoreOrder): string {
  const balanceDue = asNumber(raw.balanceDue);
  const total = asNumber(raw.totalAmount);

  if (balanceDue <= 0) {
    return `Paid ₹${total.toFixed(2)} (${asText(raw.paymentMethod, "online")})`;
  }

  return `Unpaid ₹${balanceDue.toFixed(2)} (Collect at Counter)`;
}

export function mapOrderDetails(
  id: string,
  raw: FirestoreOrder,
  documents: { id: string; data: FirestoreOrderDocument }[]
): OrderDetails {
  const status = toOrderStatus(raw.orderStatus);
  const step = resolveFulfillmentStep(raw);
  const timestamps = stepTimestamps(raw);
  const createdMs = toMillis(raw.createdAt);
  const updatedMs = toMillis(raw.updatedAt) || createdMs;
  const fulfillmentMode = asText(raw.fulfillmentMode, "pickup");
  const mappedDocuments = documents.map((entry) =>
    mapOrderDocument(entry.id, entry.data, fulfillmentMode)
  );
  const primary = mappedDocuments[0];

  return {
    id,
    orderCode: asText(raw.orderCode, id),
    rawStatus: raw.orderStatus,
    paidLabel: paidLabel(raw),
    statusLabel: status,
    placedAt: formatDateTime(createdMs),
    placedAgo: formatRelative(createdMs),
    fastTrack: false,
    documentCount: asNumber(raw.documentCount, mappedDocuments.length),
    document: primary?.document,
    documents: mappedDocuments,
    specs: primary?.specs ?? [],
    workflow: buildWorkflow(status, step, timestamps, createdMs, updatedMs),
    actions: FULFILLMENT_LABELS.map((label, index) => ({
      label,
      done: index < step,
      time:
        index < step
          ? formatDateTime(
              timestamps[index] ||
                (index === 0 ? createdMs : updatedMs || createdMs)
            )
          : undefined,
    })),
    billing: buildBilling(raw),
    customer: buildCustomer(raw),
    bin: "",
  };
}

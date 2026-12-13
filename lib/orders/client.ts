import type { PaymentMethod } from "@/types/orders";

export type OrderMutation =
  | { action: "accept" }
  | { action: "reject" }
  | { action: "advanceFulfillment"; step: number }
  | { action: "handover"; pin: string }
  | { action: "collectPayment"; amount: number; method: PaymentMethod }
  | {
      action: "completeOrder";
      pin: string;
      amount?: number;
      method?: PaymentMethod;
    };

export type DocumentMode = "view" | "download";

export async function patchOrder(
  id: string,
  mutation: OrderMutation
): Promise<void> {
  const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(mutation),
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
    };

    throw new Error(data.error ?? "Could not update order.");
  }
}

export async function getDocumentUrl(
  orderId: string,
  documentId: string,
  mode: DocumentMode
): Promise<string> {
  const params = new URLSearchParams({ mode });
  const response = await fetch(
    `/api/orders/${encodeURIComponent(orderId)}/documents/${encodeURIComponent(documentId)}/url?${params.toString()}`
  );

  const data = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };

  if (!response.ok || !data.url) {
    throw new Error(data.error ?? "Could not open document.");
  }

  return data.url;
}

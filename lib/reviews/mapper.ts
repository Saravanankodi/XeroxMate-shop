import { formatDateTime, toMillis } from "@/lib/orders/mapper";
import { getInitials } from "@/lib/utils";
import type { FirestoreReview } from "@/types/review-firestore";
import type { Review, ReviewResponse, ReviewSummary } from "@/types/reviews";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

function normalizeRating(value: unknown): number {
  const rating = Math.round(asNumber(value, 0));
  if (rating < 1) return 0;
  if (rating > 5) return 5;
  return rating;
}

function avatarTone(seed: string): "blue" | "mint" {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash + seed.charCodeAt(i)) % 2;
  }
  return hash === 0 ? "blue" : "mint";
}

function mapResponse(raw: FirestoreReview["response"]): ReviewResponse | undefined {
  if (!raw || typeof raw !== "object") {
    return undefined;
  }

  const body = asString(raw.body).trim();
  if (!body) {
    return undefined;
  }

  return {
    author: asString(raw.author, "Shop"),
    date: formatDateTime(toMillis(raw.createdAt ?? null)),
    body,
  };
}

export function mapReview(id: string, raw: FirestoreReview): Review {
  const createdAt = toMillis(raw.createdAt ?? null);
  const customerName = asString(raw.customerName, "Customer");
  const response = mapResponse(raw.response);
  const comment = asString(raw.comment).trim();

  return {
    id,
    comment,
    customerName,
    customerInitial: getInitials(customerName) || "C",
    avatarTone: avatarTone(raw.customerId ?? id),
    dateShort: createdAt
      ? new Date(createdAt).toLocaleDateString("en-GB")
      : "—",
    dateFull: formatDateTime(createdAt),
    rating: normalizeRating(raw.rating),
    orderId: asString(raw.orderId),
    items: asStringArray(raw.items),
    paid: asString(raw.paid),
    paymentMethod: asString(raw.paymentMethod),
    helpful: Math.max(0, Math.round(asNumber(raw.helpful, 0))),
    status: response ? "replied" : "awaiting",
    response,
    createdAt,
  };
}

export function buildReviewSummary(reviews: Review[]): ReviewSummary {
  const total = reviews.length;
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>;
  let sum = 0;
  let recommended = 0;

  for (const review of reviews) {
    const rating = review.rating;
    if (rating >= 1 && rating <= 5) {
      counts[rating as 1 | 2 | 3 | 4 | 5] += 1;
      sum += rating;
      if (rating >= 4) recommended += 1;
    }
  }

  const averageRating = total > 0 ? Math.round((sum / total) * 10) / 10 : 0;
  const recommendedPercent = total > 0 ? Math.round((recommended / total) * 100) : 0;

  return {
    averageRating,
    total,
    recommendedPercent,
    breakdown: ([5, 4, 3, 2, 1] as const).map((stars) => ({
      stars,
      count: counts[stars],
      percentage: total > 0 ? Math.round((counts[stars] / total) * 100) : 0,
    })),
  };
}

import "server-only";

import type { Review, ReviewSummary } from "@/types/reviews";

import { buildReviewSummary, mapReview } from "./mapper";
import { fetchShopReviews } from "./repository";

export interface ReviewFilters {
  rating?: number;
  search?: string;
}

export interface ShopReviewsResult {
  reviews: Review[];
  summary: ReviewSummary;
}

function matchesFilters(review: Review, filters: ReviewFilters): boolean {
  if (filters.rating && review.rating !== filters.rating) {
    return false;
  }

  const query = filters.search?.trim().toLowerCase();
  if (!query) {
    return true;
  }

  return [
    review.customerName,
    review.orderId,
    review.comment,
    review.paymentMethod,
    review.response?.body ?? "",
    ...review.items,
  ]
    .join(" ")
    .toLowerCase()
    .includes(query);
}

export async function getShopReviews(
  shopId: string,
  filters: ReviewFilters = {}
): Promise<ShopReviewsResult> {
  const raw = await fetchShopReviews(shopId);
  const all = raw
    .map((entry) => mapReview(entry.id, entry.data))
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

  return {
    reviews: all.filter((review) => matchesFilters(review, filters)),
    summary: buildReviewSummary(all),
  };
}

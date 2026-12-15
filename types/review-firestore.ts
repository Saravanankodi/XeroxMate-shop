import type { TimestampLike } from "./order-firestore";

export interface FirestoreReviewResponse {
  author?: string;
  body?: string;
  createdAt?: TimestampLike | null;
}

export interface FirestoreReview {
  comment?: string;
  rating?: number;
  shopId?: string;
  customerId?: string;
  orderId?: string;
  createdAt?: TimestampLike | null;
  customerName?: string;
  orderCode?: string;
  items?: string[];
  paid?: string;
  paymentMethod?: string;
  helpful?: number;
  status?: string;
  response?: FirestoreReviewResponse | null;
}

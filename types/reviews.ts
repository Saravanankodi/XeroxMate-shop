export interface ReviewResponse {
  author: string;
  date: string;
  body: string;
}

export interface Review {
  id: string;
  comment: string;
  customerName: string;
  customerInitial: string;
  avatarTone: "blue" | "mint";
  dateShort: string;
  dateFull: string;
  rating: number;
  orderId: string;
  items: string[];
  paid: string;
  paymentMethod: string;
  helpful: number;
  status: "awaiting" | "replied";
  response?: ReviewResponse;
  createdAt: number;
}

export interface RatingBreakdownItem {
  stars: 1 | 2 | 3 | 4 | 5;
  count: number;
  percentage: number;
}

export interface ReviewSummary {
  averageRating: number;
  total: number;
  recommendedPercent: number;
  breakdown: RatingBreakdownItem[];
}

export type RatingFilter = "all" | 5 | 4 | 3 | 2 | 1;

import "server-only";

import { getReviewsCollection } from "@/lib/firebase/firestore";
import type { FirestoreReview } from "@/types/review-firestore";

export interface RawReview {
  id: string;
  data: FirestoreReview;
}

export async function fetchShopReviews(shopId: string): Promise<RawReview[]> {
  const snapshot = await getReviewsCollection()
    .where("shopId", "==", shopId)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    data: doc.data() as FirestoreReview,
  }));
}

"use client";

import { useEffect, useMemo, useState } from "react";

import type { RatingFilter, Review, ReviewSummary } from "./types";
import RatingOverview from "./RatingOverview";
import ReviewAuxiliaryRail from "./ReviewAuxiliaryRail";
import ReviewHeader from "./ReviewHeader";
import ReviewList from "./ReviewList";

const emptySummary: ReviewSummary = {
  averageRating: 0,
  total: 0,
  recommendedPercent: 0,
  breakdown: [
    { stars: 5, count: 0, percentage: 0 },
    { stars: 4, count: 0, percentage: 0 },
    { stars: 3, count: 0, percentage: 0 },
    { stars: 2, count: 0, percentage: 0 },
    { stars: 1, count: 0, percentage: 0 },
  ],
};

export default function ReviewDashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>(emptySummary);
  const [search] = useState("");
  const [ratingFilter] = useState<RatingFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch("/api/reviews", { cache: "no-store" });
        const data = (await response.json()) as {
          reviews?: Review[];
          summary?: ReviewSummary;
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error ?? "Could not load reviews.");
        }

        if (active) {
          setReviews(data.reviews ?? []);
          setSummary(data.summary ?? emptySummary);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load reviews."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const query = search.trim().toLowerCase();

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesRating =
        ratingFilter === "all" || review.rating === ratingFilter;

      if (!matchesRating) {
        return false;
      }

      if (!query) {
        return true;
      }

      const searchable = [
        review.customerName,
        review.orderId,
        review.comment,
        review.paymentMethod,
        review.response?.body ?? "",
        ...review.items,
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [query, ratingFilter, reviews]);

  const exportReviews = () => {
    const headers = [
      "Customer",
      "Rating",
      "Order ID",
      "Items",
      "Paid",
      "Payment Method",
      "Date",
      "Review",
      "Response",
      "Helpful",
      "Status",
    ];

    const rows = filteredReviews.map((review) => [
      review.customerName,
      review.rating.toFixed(1),
      review.orderId,
      review.items.join(" | "),
      review.paid,
      review.paymentMethod,
      review.dateFull,
      review.comment,
      review.response?.body ?? "",
      String(review.helpful),
      review.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "customer-reviews.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-2 p-2 sm:px-2 sm:py-3 xl:space-y-2.5 xl:py-3 2xl:px-5 2xl:py-4">
      <ReviewHeader onExport={exportReviews} />

      <RatingOverview summary={summary} />

      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-danger-soft px-4 py-3 text-xs font-semibold text-danger-ink"
        >
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_352px]">
        <ReviewList reviews={filteredReviews} loading={loading} />
        <ReviewAuxiliaryRail />
      </div>
    </div>
  );
}

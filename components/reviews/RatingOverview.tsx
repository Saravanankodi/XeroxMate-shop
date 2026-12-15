import type { ReviewSummary } from "./types";
import RatingDistribution from "./RatingDistribution";
import RatingHero from "./RatingHero";

export default function RatingOverview({
  summary,
}: {
  summary: ReviewSummary;
}) {
  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-[451px_minmax(0,1fr)]">
      <RatingHero
        averageRating={summary.averageRating}
        total={summary.total}
        recommendedPercent={summary.recommendedPercent}
      />
      <RatingDistribution breakdown={summary.breakdown} />
    </section>
  );
}

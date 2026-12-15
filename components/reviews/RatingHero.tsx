import { ThumbsUp } from "lucide-react";

import ReviewStars from "./ReviewStars";

export default function RatingHero({
  averageRating,
  total,
  recommendedPercent,
}: {
  averageRating: number;
  total: number;
  recommendedPercent: number;
}) {
  const displayAverage = total > 0 ? averageRating.toFixed(1) : "—";
  const rounded = Math.round(averageRating);

  return (
    <div className="relative flex flex-col justify-between rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)]  overflow-hidden bg-navy p-6">
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 rounded-full bg-brand/20 blur-[20px]"
      />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase leading-3.5 tracking-[0.55px] text-icon-soft">
          Store Rating Score
        </p>

        <span className="inline-flex h-[18px] items-center rounded-full bg-brand px-2 text-xs font-bold leading-3.5 text-[#FEFCFF]">
          Top 1% Tier
        </span>
      </div>

      <div className="relative z-10 flex items-center gap-8">
        <p className="font-heading text-[56px] font-bold leading-[56px] tracking-[-1.4px] text-white">
          {displayAverage}
        </p>

        <div>
          <ReviewStars
            rating={rounded}
            size={20}
            className="text-mint"
          />

          <p className="mt-1 text-xs font-semibold leading-3.5 text-icon-soft">
            Based on {total} verified student review{total === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-4 rounded-xl bg-navy-deep/40 px-2 pb-2 pt-4">
        <div className="flex items-center gap-1">
          <ThumbsUp size={17} className="text-mint" />
          <span className="text-xs font-semibold leading-3.5 text-white">
            {recommendedPercent}% Recommended
          </span>
        </div>

        <span className="text-[11px] font-semibold leading-3.5 text-icon-soft">
          {total} of {total} review{total === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}

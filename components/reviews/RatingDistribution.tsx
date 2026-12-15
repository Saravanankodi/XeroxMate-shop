import { BadgeCheck, Star } from "lucide-react";

import type { RatingBreakdownItem } from "./types";
import ReviewSurface from "./ReviewSurface";

export default function RatingDistribution({
  breakdown,
}: {
  breakdown: RatingBreakdownItem[];
}) {
  return (
    <ReviewSurface className="flex flex-col gap-4 p-5 px-6 xl:self-start">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-heading text-base font-semibold leading-[22px] text-ink">
          Star Distribution
        </h2>

        <span className="text-xs font-semibold leading-3.5 text-brand-strong">
          Active Term 2026
        </span>
      </div>

      <div className="space-y-2">
        {breakdown.map((item) => (
          <div
            key={item.stars}
            className="flex items-center gap-2"
          >
            <span className="flex w-7 items-center gap-0.5 text-[11px] font-semibold leading-3.5 text-ink">
              {item.stars}
              <Star
                size={12}
                className="fill-brand-strong text-brand-strong"
              />
            </span>

            <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-lilac-soft">
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-brand-strong"
                style={{ width: `${item.percentage}%` }}
              />
            </span>

            <span className="w-8 text-right text-[11px] font-semibold leading-3.5 text-ink">
              {item.count}
            </span>

            <span className="w-10 text-right text-[11px] leading-3.5 text-muted">
              {item.percentage}%
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1 text-xs leading-4 text-muted">
        <BadgeCheck
          size={14}
          className="shrink-0 text-brand-strong"
        />
        Reviews verified against scanned counter OTP checkouts.
      </div>
    </ReviewSurface>
  );
}

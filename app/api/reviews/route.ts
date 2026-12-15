import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { getShopReviews } from "@/lib/reviews/service";

export async function GET(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const ratingParam = searchParams.get("rating");
  const ratingNum = ratingParam ? Number(ratingParam) : NaN;
  const rating =
    Number.isInteger(ratingNum) && ratingNum >= 1 && ratingNum <= 5
      ? ratingNum
      : undefined;

  try {
    const result = await getShopReviews(user.uid, {
      rating,
      search: searchParams.get("search") ?? undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to load reviews", error);
    const message =
      error instanceof Error ? error.message : "Could not load reviews.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

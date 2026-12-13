import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import {
  createWithdrawalRequest,
  listWithdrawalRequests,
} from "@/lib/wallet/server";

export async function GET(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tab = searchParams.get("tab") === "history" ? "history" : "request";

  try {
    const withdrawals = await listWithdrawalRequests(user.uid, tab);
    return NextResponse.json({ withdrawals });
  } catch (error) {
    console.error("Failed to load withdrawals", error);
    return NextResponse.json(
      { error: "Could not load withdrawals." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const withdrawal = await createWithdrawalRequest(user.uid, body);
    return NextResponse.json({ status: "ok", withdrawal }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not create withdrawal request.",
      },
      { status: 400 }
    );
  }
}


import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { endShift, startShift } from "@/lib/shop/server";

export async function PATCH(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;

  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }

  try {
    if (body.action === "startShift") {
      await startShift(user.uid);
    } else if (body.action === "endShift") {
      await endShift(user.uid);
    } else {
      return NextResponse.json(
        { error: "Invalid shift action." },
        { status: 400 }
      );
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Failed to update shift:", error);

    return NextResponse.json(
      { error: "Could not update shift." },
      { status: 500 }
    );
  }
}

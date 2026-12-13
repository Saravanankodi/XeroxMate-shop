import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { cancelWithdrawalRequest } from "@/lib/wallet/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
    };

    if (body.action !== "cancel") {
      return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
    }

    await cancelWithdrawalRequest(user.uid, id);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not update withdrawal.";
    const status = message.includes("not found")
      ? 404
      : message.includes("Only pending")
        ? 409
        : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

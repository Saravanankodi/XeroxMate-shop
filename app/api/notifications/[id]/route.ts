import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { markRead } from "@/lib/notifications/service";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    await markRead(user.uid, id);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Failed to mark notification read", error);
    return NextResponse.json({ error: "Could not update notification." }, { status: 500 });
  }
}

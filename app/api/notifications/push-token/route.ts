import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { registerPushToken, unregisterPushToken } from "@/lib/notifications/service";
import type { PushPlatform } from "@/types/notifications";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { token?: string; platform?: PushPlatform };
    if (!body.token || (body.platform !== "web" && body.platform !== "android")) {
      return NextResponse.json({ error: "Invalid token payload." }, { status: 400 });
    }

    const userAgent = request.headers.get("user-agent") ?? undefined;
    await registerPushToken(user.uid, body.token, body.platform, userAgent);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Failed to register push token", error);
    return NextResponse.json({ error: "Could not save push token." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { token?: string };
    if (!body.token) {
      return NextResponse.json({ error: "Invalid token payload." }, { status: 400 });
    }
    await unregisterPushToken(user.uid, body.token);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Failed to remove push token", error);
    return NextResponse.json({ error: "Could not remove push token." }, { status: 500 });
  }
}

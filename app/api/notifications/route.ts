import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { getNotifications, markAllRead, emitShopNotification } from "@/lib/notifications/service";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const result = await getNotifications(user.uid);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to load notifications", error);
    return NextResponse.json({ error: "Could not load notifications." }, { status: 500 });
  }
}

export async function PATCH() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await markAllRead(user.uid);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Failed to mark notifications read", error);
    return NextResponse.json({ error: "Could not update notifications." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      type?: string;
      orderId?: string;
      orderCode?: string;
      title?: string;
      body?: string;
      dedupeKey?: string;
    };

    // Allow only safe client-created notification: new_order deduped.
    if (body.type !== "new_order" || !body.orderId || !body.title || !body.dedupeKey) {
      return NextResponse.json({ error: "Invalid notification payload." }, { status: 400 });
    }
    if (body.dedupeKey !== `new_order:${body.orderId}`) {
      return NextResponse.json({ error: "Invalid dedupe key." }, { status: 400 });
    }

    const id = await emitShopNotification(user.uid, {
      type: "new_order",
      title: body.title,
      body: body.body ?? "A new order is waiting for action.",
      orderId: body.orderId,
      href: `/orders/${encodeURIComponent(body.orderId)}`,
      dedupeKey: body.dedupeKey,
    });

    return NextResponse.json({ status: "ok", id }, { status: 201 });
  } catch (error) {
    console.error("Failed to create notification", error);
    return NextResponse.json({ error: "Could not create notification." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { getShopOrder } from "@/lib/orders/service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const order = await getShopOrder(user.uid, id);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Failed to load order", error);
    return NextResponse.json(
      { error: "Could not load order." },
      { status: 500 }
    );
  }
}

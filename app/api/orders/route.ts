import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { getShopOrders } from "@/lib/orders/service";
import { UI_STATUSES } from "@/lib/orders/status";
import type { OrderStatus } from "@/types/orders";

export async function GET(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status =
    statusParam && UI_STATUSES.includes(statusParam as OrderStatus)
      ? (statusParam as OrderStatus)
      : undefined;

  try {
    const result = await getShopOrders(user.uid, {
      status,
      search: searchParams.get("search") ?? undefined,
      unpaidOnly: searchParams.get("unpaidOnly") === "true",
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to load orders", error);
    return NextResponse.json(
      { error: "Could not load orders." },
      { status: 500 }
    );
  }
}

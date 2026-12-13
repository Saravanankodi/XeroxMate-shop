import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { getWalletOverview } from "@/lib/wallet/server";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const overview = await getWalletOverview(user.uid);
    return NextResponse.json(overview);
  } catch (error) {
    console.error("Failed to load wallet overview", error);
    return NextResponse.json(
      { error: "Could not load wallet overview." },
      { status: 500 }
    );
  }
}

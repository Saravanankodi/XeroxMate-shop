import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import { fetchOrder, fetchOrderDocument } from "@/lib/orders/repository";

interface RouteContext {
  params: Promise<{ id: string; docId: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, docId } = await context.params;
  const mode = new URL(request.url).searchParams.get("mode") ?? "view";

  try {
    const rawOrder = await fetchOrder(id);

    if (!rawOrder || rawOrder.data.shopId !== user.uid) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const document = await fetchOrderDocument(id, docId);

    if (!document) {
      return NextResponse.json(
        { error: "Document not found." },
        { status: 404 }
      );
    }

    const fileKey = (document.data.fileKey ?? "").replace(/^\/+/, "");
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

    if (!fileKey || !cloudName) {
      return NextResponse.json(
        { error: "Document file is unavailable." },
        { status: 404 }
      );
    }

    const resourceType =
      document.data.fileType === "application/pdf" ? "raw" : "image";
    const flag = mode === "download" ? "fl_attachment/" : "";
    const url = `https://res.cloudinary.com/${cloudName}/${resourceType}/upload/${flag}${fileKey}`;

    return NextResponse.json({ url });
  } catch (error) {
    console.error("Failed to resolve document url", error);
    return NextResponse.json(
      { error: "Could not resolve document." },
      { status: 500 }
    );
  }
}

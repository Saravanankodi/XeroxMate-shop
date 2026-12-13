import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/firebase/session";
import {
  acceptOrder,
  advanceFulfillment,
  collectPayment,
  completeHandover,
  completeOrder,
  getShopOrder,
  rejectOrder,
} from "@/lib/orders/service";
import type { PaymentMethod } from "@/types/orders";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const PAYMENT_METHODS: PaymentMethod[] = ["cash", "upi", "card"];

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

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: Record<string, unknown>;

  try {
    const parsed = (await request.json()) as unknown;

    if (!parsed || typeof parsed !== "object") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    switch (body.action) {
      case "accept":
        await acceptOrder(user.uid, id);
        break;

      case "reject":
        await rejectOrder(user.uid, id);
        break;

      case "advanceFulfillment": {
        const step = Number(body.step);

        if (!Number.isInteger(step)) {
          return NextResponse.json(
            { error: "Invalid fulfillment step." },
            { status: 400 }
          );
        }

        await advanceFulfillment(user.uid, id, step);
        break;
      }

      case "handover":
        await completeHandover(user.uid, id, String(body.pin ?? ""));
        break;

      case "completeOrder": {
        let payment: { amount: number; method: PaymentMethod } | undefined;

        if (body.amount !== undefined && body.amount !== null) {
          const amount = Number(body.amount);
          const method = body.method as PaymentMethod;

          if (!Number.isFinite(amount) || amount <= 0) {
            return NextResponse.json(
              { error: "Enter a valid payment amount." },
              { status: 400 }
            );
          }

          if (!PAYMENT_METHODS.includes(method)) {
            return NextResponse.json(
              { error: "Choose a valid payment method." },
              { status: 400 }
            );
          }

          payment = { amount, method };
        }

        const result = await completeOrder(user.uid, id, {
          pin: String(body.pin ?? ""),
          payment,
        });

        return NextResponse.json({ ok: true, ...result });
      }

      case "collectPayment": {
        const amount = Number(body.amount);
        const method = body.method as PaymentMethod;

        if (!Number.isFinite(amount) || amount <= 0) {
          return NextResponse.json(
            { error: "Enter a valid payment amount." },
            { status: 400 }
          );
        }

        if (!PAYMENT_METHODS.includes(method)) {
          return NextResponse.json(
            { error: "Choose a valid payment method." },
            { status: 400 }
          );
        }

        const result = await collectPayment(user.uid, id, { amount, method });

        return NextResponse.json({ ok: true, ...result });
      }

      default:
        return NextResponse.json(
          { error: "Unsupported action." },
          { status: 400 }
        );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not update order.";
    const status = message === "Order not found." ? 404 : 400;

    return NextResponse.json({ error: message }, { status });
  }
}

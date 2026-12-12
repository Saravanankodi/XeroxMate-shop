import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import BillingEarnings from "@/components/orders/BillingEarnings";
import CounterHandover from "@/components/orders/CounterHandover";
import CustomerDetails from "@/components/orders/CustomerDetails";
import FulfillmentActions from "@/components/orders/FulfillmentActions";
import OrderDetailsHeader from "@/components/orders/OrderDetailsHeader";
import OrderDocumentPanel from "@/components/orders/OrderDocumentPanel";
import PaymentCollection from "@/components/orders/PaymentCollection";
import ProductionWorkflow from "@/components/orders/ProductionWorkflow";
import { verifySession } from "@/lib/firebase/session";
import { getShopOrder } from "@/lib/orders/service";

export const metadata: Metadata = {
  title: "Order Details | Tamil Printers",
  description: "Review print specifications and fulfill an order.",
};

export const instant = false;

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  await connection();

  const user = await verifySession();
  const { id } = await params;
  const order = await getShopOrder(user.uid, id);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-2 p-2 sm:px-2 sm:py-3 xl:space-y-2.5 xl:py-3 2xl:px-5 2xl:py-4">
      <OrderDetailsHeader order={order} />

      <ProductionWorkflow stages={order.workflow} />

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] 2xl:gap-6">
        <div className="space-y-4 sm:space-y-5">
          <OrderDocumentPanel documents={order.documents} />
        </div>

        <div className="space-y-4 sm:space-y-5">
          <FulfillmentActions steps={order.actions} bin={order.bin ?? ""} />

          <CounterHandover
            customerName={order.customer.name}
            passcode={order.customer.passcode}
          />

          <BillingEarnings billing={order.billing} />

          <PaymentCollection amountDue={order.billing.total} />

          <CustomerDetails customer={order.customer} />
        </div>
      </div>
    </div>
  );
}

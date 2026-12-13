import { FileImage } from "lucide-react";

import Badge from "@/components/ui/Badge";
import IconTile from "@/components/ui/IconTile";
import type { OrderDocumentDetail } from "@/types/orders";

import DocumentPreview from "./DocumentPreview";

interface OrderDocumentPanelProps {
  orderId: string;
  documents: OrderDocumentDetail[];
}

export default function OrderDocumentPanel({
  orderId,
  documents,
}: OrderDocumentPanelProps) {
  return (
    <section className="dashboard-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={FileImage} size="sm" />

          <div className="min-w-0">
            <h2 className="font-heading text-base font-semibold leading-6 text-ink sm:text-[17px]">
              Document Details &amp; Job Preview
            </h2>

            <p className="mt-0.5 text-xs leading-4 text-muted">
              {documents.length} documents queued for production
            </p>
          </div>
        </div>

        <Badge tone="info" size="md">
          {documents.length} Documents
        </Badge>
      </div>

      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
        <DocumentPreview orderId={orderId} documents={documents} />
      </div>
    </section>
  );
}

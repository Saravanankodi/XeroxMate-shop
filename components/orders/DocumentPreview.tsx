"use client";

import {
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileImage,
  Printer,
} from "lucide-react";
import { useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { OrderDocumentDetail } from "@/types/orders";

import PrintSpecification from "./PrintSpecification";

interface DocumentPreviewProps {
  documents: OrderDocumentDetail[];
}

export default function DocumentPreview({
  documents,
}: DocumentPreviewProps) {
  const [openIds, setOpenIds] = useState<string[]>(() =>
    documents[0] ? [documents[0].document.id] : []
  );

  function toggle(id: string) {
    setOpenIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <div className="space-y-2">
      {documents.map(({ document, specs }, index) => {
        const open = openIds.includes(document.id);
        const panelId = `specs-${document.id}`;

        return (
          <div
            key={document.id}
            className="overflow-hidden rounded-xl border border-line bg-lilac"
          >
            <button
              type="button"
              onClick={() => toggle(document.id)}
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={`${open ? "Hide" : "Show"} print specification for ${document.fileName}`}
              className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-lilac-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/30"
            >
              <span className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-ink text-white">
                <FileImage size={20} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">Document {index + 1}</Badge>

                  {open ? <Badge tone="success">Viewing</Badge> : null}
                </span>

                <span className="mt-1 block truncate text-sm font-semibold text-ink">
                  {document.fileName}
                </span>

                <span className="block text-xs text-muted">
                  {document.kind} · {document.pages}{" "}
                  {document.pages === 1 ? "Page" : "Pages"} · {document.size}
                </span>
              </span>

              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-muted transition-transform",
                  open && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            <div id={panelId} hidden={!open} className="bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stepper px-4 py-2.5">
                <span className="text-xs font-bold uppercase tracking-wide text-navy">
                  Print Specification
                </span>

                <Badge tone="neutral" size="md" className="flex text-muted">
                  <CheckCircle2 size={12} className="text-brand-strong" />
                  Verified Settings
                </Badge>
              </div>

              <PrintSpecification specs={specs} />
            </div>
          </div>
        );
      })}

      <div className="flex flex-wrap max-sm:justify-center gap-2 pt-1">
        <Button variant="outline" size="sm">
          <Eye size={14} />
          Preview
        </Button>

        <Button variant="outline" size="sm">
          <Download size={14} />
          Raw
        </Button>

        <Button variant="primary" size="sm">
          <Printer size={14} />
          Print
        </Button>
      </div>
    </div>
  );
}

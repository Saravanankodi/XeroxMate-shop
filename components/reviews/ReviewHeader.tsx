import { Download, QrCode } from "lucide-react";

import MobilePageHeader from "@/components/layout/MobilePageHeader";

interface ReviewHeaderProps {
  onExport: () => void;
}

export default function ReviewHeader({
  onExport,
}: ReviewHeaderProps) {
  return (
    <>
      <MobilePageHeader title="Customer Feedback & Reviews" />

      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-130">
          <h1 className="hidden font-heading text-[30px] font-bold leading-[38px] tracking-[-0.75px] text-ink lg:block">
            Customer Feedback & Reviews
          </h1>

          <p className="mt-1 hidden sm:block text-sm leading-5 text-muted">
            Monitor verified campus student reviews, reply to
            ratings, and maintain your Madurai West Hub quality
            tier.
          </p>
        </div>

        <div className="hidden sm:flex w-full flex-col gap-2 xl:w-104">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex h-10 items-center gap-1 rounded-xl bg-white px-4 font-heading text-sm font-semibold leading-5 text-ink shadow-sm transition hover:bg-lilac"
            >
              <QrCode size={15} className="text-brand-strong" />
              Share Counter QR
            </button>

            <button
              type="button"
              onClick={onExport}
              className="inline-flex h-10 items-center gap-1 rounded-xl bg-white px-4 font-heading text-sm font-semibold leading-5 text-ink shadow-sm transition hover:bg-lilac"
            >
              <Download size={14} className="text-muted" />
              Export Reviews (CSV)
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

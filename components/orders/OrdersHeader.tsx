"use client";

import MobilePageHeader from "@/components/layout/MobilePageHeader";

interface OrdersHeaderProps {
  title?: string;
}

export default function OrdersHeader({
  title = "Orders Details",
}: OrdersHeaderProps) {
  return (
    <>
      <MobilePageHeader title={title} />

      <header className="dashboard-card hidden items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-4 sm:py-3 lg:flex">
        <div className="min-w-0">
          <h1 className="truncate font-heading text-[22px] sm:text-2xl font-semibold leading-tight text-ink ">
            {title}
          </h1>
        </div>
      </header>
    </>
  );
}

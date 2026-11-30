"use client";

import { Menu } from "lucide-react";

import { useMobileNav } from "./MobileNavContext";

interface MobilePageHeaderProps {
  title: string;
}

export default function MobilePageHeader({
  title,
}: MobilePageHeaderProps) {
  const { openSidebar } = useMobileNav();

  return (
    <header className="flex items-center gap-2 lg:hidden">
      <button
        type="button"
        onClick={openSidebar}
        aria-label="Open navigation"
        className="inline-flex h-9 w-9  shrink-0 items-center justify-center rounded-lg bg-white text-navy shadow-sm"
      >
        <Menu size={20} />
      </button>

      <h1 className="min-w-0 font-heading text-2xl h-fit my-auto font-bold text-navy">
        {title}
      </h1>
    </header>
  );
}

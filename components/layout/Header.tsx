"use client";

import { useState } from "react";
import type { ShopShift } from "@/types/shop";
import { Menu, Power } from "lucide-react";

import Button from "../ui/Button";
import { patchShift } from "@/lib/shop/client";

interface HeaderProps {
  onMenuClick: () => void;
  shift: ShopShift;
}

export default function Header({ onMenuClick, shift }: HeaderProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleShiftToggle = async () => {
    if (loading) return;

    if (
      shift.isActive &&
      !window.confirm("Are you sure you want to end your shift?")
    ) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      await patchShift({
        action: shift.isActive ? "endShift" : "startShift",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update shift."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-navy shadow-sm lg:hidden"
          >
            <Menu size={20} />
          </button>

          <h1 className="font-heading text-[22px] font-bold leading-8 text-navy sm:text-2xl sm:leading-9 sm:tracking-tight xl:text-[30px] xl:leading-9.5">
            Dashboard
          </h1>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-0.5">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-strong" />
          <span className="whitespace-nowrap text-[11px] font-bold leading-3.5 text-brand-strong">
            Real-time Feed
          </span>
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <div className="flex items-center rounded-xl bg-white p-1 shadow-sm">
          <div className="flex items-center gap-2 rounded-lg bg-lilac-soft px-3 py-1.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                shift.isActive ? "bg-brand" : "bg-gray-400"
              }`}
            />
            <span className="text-xs font-semibold leading-4 text-navy">
              {shift.isActive
                ? "Accepting Online Orders"
                : "Not Accepting Orders"}
            </span>
          </div>
        </div>

        <Button
          variant={shift.isActive ? "danger" : "success"}
          size="md"
          loading={loading}
          disabled={loading}
          onClick={handleShiftToggle}
          className="rounded-xl"
        >
          {!loading && <Power size={14} />}
          {shift.isActive ? "End Shift" : "Start Shift"}
        </Button>
      </div>

      {error && (
        <p role="alert" className="w-full text-sm text-danger sm:text-right">
          {error}
        </p>
      )}
    </header>
  );
}
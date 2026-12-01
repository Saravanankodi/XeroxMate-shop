"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface OfflineScreenProps {
  overlay?: boolean;
}

export default function OfflineScreen({ overlay = false }: OfflineScreenProps) {
  const router = useRouter();

  return (
    <section
      role="alert"
      aria-live="assertive"
      className={cn(
        "flex min-h-screen w-full items-center justify-center bg-surface p-5",
        overlay && "fixed inset-0 z-50 bg-surface/95 backdrop-blur-sm"
      )}
    >
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lilac text-navy">
          <WifiOff className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-heading text-3xl font-extrabold text-navy">
          You&apos;re offline
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Your connection is unavailable. Check your internet connection and
          try again.
        </p>
        <Button className="mt-6" onClick={() => router.refresh()}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </section>
  );
}

"use client";

import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useAndroidBackButton() {
  const router = useRouter();

  useEffect(() => {
    if (
      !Capacitor.isNativePlatform() ||
      Capacitor.getPlatform() !== "android"
    ) {
      return;
    }

    const listener = App.addListener("backButton", ({ canGoBack }) => {
      if (window.history.length > 1 && canGoBack) {
        router.back();
        return;
      }

      router.push("/");
    });

    return () => {
      void listener
        .then((handle) => handle.remove())
        .catch(() => {});
    };
  }, [router]);
}

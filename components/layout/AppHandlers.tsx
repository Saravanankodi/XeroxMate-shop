"use client";

import { useAndroidBackButton } from "@/hooks/useAndroidBackButton";

import OfflineHandler from "./OfflineHandler";

export default function AppHandlers() {
  useAndroidBackButton();

  return <OfflineHandler />;
}

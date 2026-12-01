"use client";

import { useOffline } from "next/offline";

import OfflineScreen from "@/components/offline/OfflineScreen";

export default function OfflineHandler() {
  const isOffline = useOffline();

  return isOffline ? <OfflineScreen overlay /> : null;
}

import type { Metadata } from "next";

import OfflineScreen from "@/components/offline/OfflineScreen";

export const metadata: Metadata = {
  title: "Offline | Tamil Printers",
  description: "Network connection unavailable",
};

export default function OfflinePage() {
  return <OfflineScreen />;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PrinterCheck } from "lucide-react";

import NotificationBell from "@/components/notifications/NotificationBell";
import { useNotificationsLive } from "@/hooks/useNotificationsLive";
import type { NotificationItem } from "@/types/notifications-ui";

import Footer from "./Footer";
import { MobileNavContext } from "./MobileNavContext";
import Sidebar from "./Sidebar";

interface AppShellProps {
  children: React.ReactNode;
  showFooter?: boolean;
  uid?: string;
  initialNotifications?: NotificationItem[];
}

export default function AppShell({
  children,
  showFooter = true,
  uid,
  initialNotifications = [],
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const notifications = useNotificationsLive(uid ?? "", initialNotifications);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      if (desktop.matches) setSidebarOpen(false);
    };

    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const value = useMemo(
    () => ({ openSidebar: () => setSidebarOpen(true) }),
    []
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <MobileNavContext.Provider value={value}>
      <div className="flex min-h-screen flex-col bg-gray-800/2.5 lg:h-screen lg:overflow-hidden">
        <div className="flex flex-1 lg:min-h-0">
          <Sidebar
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            unreadCount={unreadCount}
          />

          <div className="flex min-w-0 flex-1 flex-col lg:min-h-0">
            {uid ? (
              <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white/95 px-4 py-2 backdrop-blur lg:px-6">
                <Link href="/" className="flex items-center gap-2 lg:hidden">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-white">
                    <PrinterCheck size={16} />
                  </span>
                  <span className="font-heading text-base font-semibold text-navy">XeroxMate</span>
                </Link>
                <div className="hidden lg:block" />
                <NotificationBell notifications={notifications} />
              </div>
            ) : null}
            <main className="hide-scrollbar flex-1 lg:min-h-0 lg:overflow-y-auto">
              {children}
            </main>
          </div>
        </div>

        {showFooter ? <Footer /> : null}
      </div>
    </MobileNavContext.Provider>
  );
}

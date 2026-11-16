"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, Bell } from "lucide-react";
import { MdMenuOpen, MdClose } from "react-icons/md";
import { notificationService } from "@/app/services/notificationService";
import { usePathname } from "next/navigation";
import NotificationsDrawer from "./notificationDrawer";

interface TraderHeaderProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
}

const FOOD_APP_URL = (process.env.NEXT_PUBLIC_FOOD_APP_URL || "https://food.rw").replace(/\/+$/, "");

// Page titles, most specific first
const TITLES: [string, string][] = [
  ["/settings/manage", "Delegation"],
  ["/settings/delegation-history", "Delegation history"],
  ["/settings/authenticator", "Authenticator"],
  ["/credit", "Credit applications"],
  ["/vouchers", "Vouchers"],
  ["/orders", "Orders"],
  ["/", "Digital food store"],
];

// Same look as the food.rw dashboard header: white, page title, food.rw link, bell
export function TraderHeader({ onMenuClick, sidebarOpen }: TraderHeaderProps) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const pathname = usePathname();
  const title = TITLES.find(([path]) => (path === "/" ? pathname === "/" : pathname.startsWith(path)))?.[1] ?? "Trader dashboard";

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const response = await notificationService.getUnreadCount();
        setUnread(response.data.unreadCount);
      } catch {
        setUnread(0);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-[#DCE6DF] bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#0B2E1F] hover:bg-[#F6F9F7] md:hidden cursor-pointer"
          >
            {sidebarOpen ? <MdClose className="h-6 w-6" /> : <MdMenuOpen className="h-6 w-6" />}
          </button>
          <div className="min-w-0">
            <p className="m-0 hidden truncate text-[12px] font-bold uppercase tracking-[1.2px] text-[#00A43A] sm:block">
              Trader dashboard
            </p>
            <h1 className="fb-display m-0 truncate text-[20px] font-bold leading-tight tracking-[-0.4px] text-[#0B2E1F]">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <a
            href={FOOD_APP_URL}
            className="hidden h-10 items-center gap-1.5 rounded-full border border-[#DCE6DF] bg-white px-4 text-[14px] font-bold text-[#0B2E1F] transition-colors hover:border-[#00A43A] sm:inline-flex"
          >
            food.rw <ArrowUpRight className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => setIsNotificationsOpen(true)}
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE6DF] bg-white text-[#0B2E1F] transition-colors hover:border-[#00A43A] hover:bg-[#F6F9F7] cursor-pointer"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00A43A] px-1 text-[11px] font-bold text-white ring-2 ring-white">
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </button>
        </div>
      </div>

      <NotificationsDrawer isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
    </header>
  );
}

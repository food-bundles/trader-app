/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  CreditCard,
  Ticket,
  ShoppingCart,
  LogOut,
  User,
  Mail,
  ChevronDown,
  Settings,
  Handshake,
  NotebookPen,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { authService } from "../services/authService";
import { RoleSwitchMenu } from "./role-switch-menu";

const FOOD_APP_URL = (process.env.NEXT_PUBLIC_FOOD_APP_URL || "https://food.rw").replace(/\/+$/, "");

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CreditCard, label: "Credit applications", href: "/credit" },
  { icon: Ticket, label: "Vouchers", href: "/vouchers" },
  { icon: ShoppingCart, label: "Orders", href: "/orders" },
  {
    icon: Settings,
    label: "Settings",
    href: "/settings",
    subItems: [
      { icon: Handshake, label: "Delegation", href: "/settings/manage" },
      { icon: NotebookPen, label: "History", href: "/settings/delegation-history" },
      { icon: ShieldCheck, label: "Authenticator", href: "/settings/authenticator" },
    ],
  },
];

interface TraderSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Same look as the food.rw dashboards: dark green, soft glows, pill links
export function TraderSidebar({ isOpen, onClose }: TraderSidebarProps) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<Set<number>>(
    () => new Set(menuItems.map((m, i) => (m.subItems?.some((s) => pathname.startsWith(s.href)) ? i : -1)).filter((i) => i >= 0)),
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    authService
      .getCurrentUser()
      .then((response) => setUserData(response?.user ?? null))
      .catch(() => setUserData(null));
  }, []);

  // Close the account menu on an outside click or Escape
  useEffect(() => {
    if (!accountOpen) return;
    const onClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAccountOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  const toggle = (index: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } finally {
      window.location.assign("/login");
    }
  };

  const userName: string = userData?.username || userData?.name || "";

  return (
    <div className="relative h-screen w-60 min-w-60 overflow-hidden bg-[#0B2E1F] text-white">
      {/* Soft glows from the food.rw hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle at 0% 0%, #00D04833 0, transparent 45%), radial-gradient(circle at 100% 100%, #18A0A033 0, transparent 45%)",
        }}
      />
      <div
        className={cn(
          "relative z-10 flex h-screen w-60 min-w-60 shrink-0 flex-col transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        {/* Logo */}
        <div className="shrink-0 px-4 pb-3 pt-4">
          <Link href="/" onClick={onClose} className="inline-flex items-center gap-2.5 rounded-full bg-white py-1 pl-1.5 pr-3.5" aria-label="Food Bundles trader home">
            <Image src="/food-bundles-logo.png" alt="" width={28} height={28} className="h-7 w-auto" priority />
            <span className="fb-display text-[15px] font-bold tracking-tight text-[#0B2E1F]">Food Bundles</span>
          </Link>
          <p className="m-0 mt-2 px-1 text-[11px] font-bold uppercase tracking-[1.4px] text-[#7CF2A6]/80">Trader dashboard</p>
        </div>

        {/* Navigation */}
        <nav aria-label="Trader" className="scrollbar-hide flex-1 overflow-auto py-3">
          <ul className="space-y-0.5 px-3 pb-4">
            {menuItems.map((item, index) => {
              const hasSub = !!item.subItems?.length;
              const subActive = !!item.subItems?.some((s) => pathname === s.href);
              const isActive = !hasSub && pathname === item.href;
              const isExpanded = expanded.has(index);
              return (
                <li key={item.href}>
                  {hasSub ? (
                    <>
                      <button
                        type="button"
                        onClick={() => toggle(index)}
                        aria-expanded={isExpanded}
                        className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-[14px] font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <span className="flex min-w-0 items-center">
                          <item.icon className={cn("mr-3 h-[18px] w-[18px] shrink-0", subActive && "text-[#00D048]")} />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", !isExpanded && "-rotate-90")} />
                      </button>
                      {isExpanded && (
                        <ul className="ml-[22px] mt-0.5 space-y-0.5 border-l border-white/15 pl-2">
                          {item.subItems!.map((sub) => {
                            const on = pathname === sub.href;
                            return (
                              <li key={sub.href}>
                                <Link
                                  href={sub.href}
                                  onClick={onClose}
                                  aria-current={on ? "page" : undefined}
                                  className={cn(
                                    "flex min-h-9 items-center rounded-lg px-2.5 text-[13px] transition-colors",
                                    on ? "bg-[#00D048] font-bold text-[#0B2E1F]" : "text-white/75 hover:bg-white/10 hover:text-white",
                                  )}
                                >
                                  <sub.icon className="mr-2.5 h-3.5 w-3.5 shrink-0" />
                                  <span className="truncate">{sub.label}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-10 items-center whitespace-nowrap rounded-xl px-3 text-[14px] font-semibold transition-colors",
                        isActive ? "bg-[#00D048] text-[#0B2E1F]" : "text-white/85 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <item.icon className="mr-3 h-[18px] w-[18px] shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Account */}
        <div ref={accountRef} className="relative shrink-0 border-t border-white/10 p-3">
          {accountOpen && (
            <div className="absolute bottom-full left-3 right-3 mb-2 overflow-hidden rounded-xl bg-white text-[#0B2E1F] shadow-[0_20px_40px_-12px_#000]">
              <div className="border-b border-[#DCE6DF] px-3 py-2.5">
                <p className="m-0 truncate text-[14px] font-bold">{userName || "—"}</p>
                {userData?.email && (
                  <p className="m-0 mt-0.5 flex items-center truncate text-[12px] text-[#4A6358]">
                    <Mail className="mr-1.5 h-3 w-3 shrink-0" />
                    <span className="truncate">{userData.email}</span>
                  </p>
                )}
              </div>
              <RoleSwitchMenu />
              <a href={FOOD_APP_URL} className="flex min-h-10 items-center gap-2 px-3 text-[14px] hover:bg-[#F6F9F7]">
                <ArrowUpRight className="h-4 w-4" /> Visit food.rw
              </a>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex min-h-10 w-full items-center gap-2 px-3 text-[14px] text-red-600 hover:bg-red-50 disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                {isLoggingOut ? "Logging out…" : "Log out"}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setAccountOpen((o) => !o)}
            aria-expanded={accountOpen}
            className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-white/10 cursor-pointer"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00D048] text-[13px] font-bold text-[#0B2E1F]">
              {userName ? userName.substring(0, 2).toUpperCase() : <User className="h-4 w-4" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-bold">{userName || "…"}</span>
              <span className="block truncate text-[11px] text-white/60">Trader</span>
            </span>
            <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", accountOpen && "rotate-180")} />
          </button>
        </div>
      </div>
    </div>
  );
}

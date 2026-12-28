"use client";
import localFont from "next/font/local";
import "./globals.css";
import { TraderSidebar } from "./_components/trader-sidebar";
import { TraderHeader } from "./_components/trader-header";
import { NotificationProvider } from "./contexts/NotificationContext";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ImageKitProvider } from "@/components/ImageKitProvider";

// The food.rw fonts, self-hosted: Nunito Sans for text, Inter Tight for headings (.fb-display)
const nunitoSans = localFont({
  src: "./fonts/nunito-sans-latin-var.woff2",
  weight: "200 1000",
  variable: "--font-nunito-sans",
  display: "swap",
  fallback: ["system-ui", "arial", "sans-serif"],
});
const interTight = localFont({
  src: "./fonts/inter-tight-latin-var.woff2",
  weight: "100 900",
  variable: "--font-inter-tight",
  display: "swap",
});
const fontClasses = `${nunitoSans.className} ${nunitoSans.variable} ${interTight.variable}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const isAgreementPage = pathname === "/agreement";
  const isLoginPage = pathname === "/login";
  const isForgotPasswordPage = pathname === "/forgot-password";
  const isSessionPage = pathname === "/session";

  useEffect(() => {
    // Sync token from localStorage to cookies on app load
    const token = localStorage.getItem("auth-token");
    if (token) {
      const isProduction = process.env.NODE_ENV === "production";
      const secureAttribute = isProduction ? "secure;" : "";
      document.cookie = `auth-token=${encodeURIComponent(
        token
      )}; path=/; max-age=86400; ${secureAttribute} samesite=lax`;
    } else {
      // If no token in localStorage, check cookies
      const cookies = document.cookie.split(";");
      for (const cookie of cookies) {
        const [name, value] = cookie.trim().split("=");
        if (name === "auth-token") {
          const cookieToken = decodeURIComponent(value);
          localStorage.setItem("auth-token", cookieToken);
          break;
        }
      }
    }
  }, []);

  useEffect(() => {
    const checkScreenSize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  if (isAgreementPage || isLoginPage || isForgotPasswordPage || isSessionPage) {
    return (
      <html lang="en">
        <body className={fontClasses} suppressHydrationWarning>{children}</body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className={fontClasses} suppressHydrationWarning>
        <NotificationProvider>
          <ImageKitProvider>
            <div className="flex h-screen bg-[#F6F9F7] text-[#0B2E1F]">
              <div
                className={`${
                  sidebarOpen ? "translate-x-0" : "-translate-x-full"
                } md:translate-x-0 fixed md:relative z-50 md:z-auto transition-transform duration-300 ease-in-out`}
              >
                <TraderSidebar
                  isOpen={sidebarOpen}
                  onClose={() => setSidebarOpen(false)}
                />
              </div>

              {sidebarOpen && (
                <div
                  className="fixed inset-0 z-40 bg-[#0B2E1F]/40 md:hidden"
                  onClick={() => setSidebarOpen(false)}
                />
              )}

              <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <div className="sticky top-0 z-30 w-full shrink-0">
                  <TraderHeader
                    onMenuClick={() => setSidebarOpen(!sidebarOpen)}
                    sidebarOpen={sidebarOpen}
                  />
                </div>

                <main className="flex-1 bg-[#F6F9F7]">
                  <div className="min-h-full py-5">{children}</div>
                </main>
              </div>
            </div>
          </ImageKitProvider>
        </NotificationProvider>
      </body>
    </html>
  );
}




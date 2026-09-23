"use client";
import { Poppins } from "next/font/google";
import "./globals.css";
import { TraderSidebar } from "./_components/trader-sidebar";
import { TraderHeader } from "./_components/trader-header";
import { NotificationProvider } from "./contexts/NotificationContext";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ImageKitProvider } from "@/components/ImageKitProvider";

const poppins = Poppins({ subsets: ["latin"], weight: "400" });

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

  if (isAgreementPage || isLoginPage || isForgotPasswordPage) {
    return (
      <html lang="en">
        <body className={poppins.className} suppressHydrationWarning>{children}</body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className={poppins.className} suppressHydrationWarning>
        <NotificationProvider>
          <ImageKitProvider>
            <div className="flex h-screen bg-white">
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
                  className="fixed inset-0 z-40 md:hidden"
                  onClick={() => setSidebarOpen(false)}
                />
              )}

              <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <div className="bg-green-500 w-full shrink-0">
                  <TraderHeader
                    onMenuClick={() => setSidebarOpen(!sidebarOpen)}
                    sidebarOpen={sidebarOpen}
                  />
                </div>

                <main className="flex-1 bg-gray-100 overflow-y-auto">
                  <div className="min-h-full py-4">{children}</div>
                </main>
              </div>
            </div>
          </ImageKitProvider>
        </NotificationProvider>
      </body>
    </html>
  );
}




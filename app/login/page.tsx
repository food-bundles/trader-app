/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ILoginData } from "@/lib/types";
import { authService } from "@/app/services/authService";
import { setToken } from "@/app/hooks/axiosClient";

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [identifierError, setIdentifierError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isBackendAvailable, setIsBackendAvailable] = useState(true);
  const [backendMessage, setBackendMessage] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const savedIdentifier = localStorage.getItem("loginIdentifier");
    const savedRememberMe = localStorage.getItem("rememberMe") === "true";
    // Passwords are never stored in the browser: remove one an older version saved
    localStorage.removeItem("loginPassword");
    if (savedIdentifier && savedRememberMe) {
      setIdentifier(savedIdentifier);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (rememberMe) {
      localStorage.setItem("loginIdentifier", identifier);
      localStorage.setItem("rememberMe", "true");
    } else {
      localStorage.removeItem("loginIdentifier");
      localStorage.removeItem("loginPassword");
      localStorage.removeItem("rememberMe");
    }
  }, [identifier, rememberMe]);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/health`, {
          cache: "no-store",
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (res.ok) setIsBackendAvailable(true);
        else {
          setIsBackendAvailable(false);
          setBackendMessage("Service temporarily unavailable. Please try later.");
        }
      } catch {
        setIsBackendAvailable(false);
        setBackendMessage("Service temporarily unavailable. Please try later.");
      }
    };
    checkBackend();
  }, []);

  function isValidPhone(phone: string) {
    return /^\+?[0-9]{10,15}$/.test(phone);
  }

  function isValidTIN(tin: string) {
    return /^[0-9]{9}$/.test(tin);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isBackendAvailable) return;
    setIsLoading(true);
    setError("");
    setIdentifierError("");
    setPasswordError("");

    if (
      !identifier.includes("@") &&
      !isValidPhone(identifier) &&
      !isValidTIN(identifier)
    ) {
      setIdentifierError("Must be email, phone (10–15 digits), or 9-digit TIN");
      setIsLoading(false);
      return;
    }

    if (!password.trim()) {
      setPasswordError("Password is required");
      setIsLoading(false);
      return;
    }

    const loginPayload: ILoginData = identifier.includes("@")
      ? { email: identifier.toLowerCase(), password }
      : isValidPhone(identifier)
      ? { phone: identifier, password }
      : { tin: identifier, password };

    try {
      const response = await authService.login(loginPayload);

      const user = response.data?.user || response.data?.data?.user || response.user;
      const userRole = user?.role;
      const token = response.data?.token || response.token;

      if (userRole && userRole !== "TRADER") {
        setError("Access denied. This portal is for Traders only.");
        // Clear the token that was saved by authService.login
        localStorage.removeItem("auth-token");
        localStorage.removeItem("user");
        document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        setIsLoading(false);
        return;
      }

      if (token) {
        setToken(token);
        localStorage.setItem("auth-token", token);
      }

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      if (!rememberMe) {
        localStorage.removeItem("loginIdentifier");
        localStorage.removeItem("loginPassword");
        localStorage.removeItem("rememberMe");
      }

      window.location.href = "/";
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || "Login failed";

      if (errorMessage.toLowerCase().includes("email") || errorMessage.toLowerCase().includes("identifier")) {
        setIdentifierError(errorMessage);
      } else if (errorMessage.toLowerCase().includes("password")) {
        setPasswordError(errorMessage);
      } else {
        setError(errorMessage);
      }
      setIsLoading(false);
    }
  }

  return (
    <div className="grid w-full max-w-[960px] overflow-hidden rounded-[24px] bg-white shadow-[0_40px_80px_-30px_#0B2E1F66] lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0B2E1F] p-10 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(circle at 0% 0%, #00D04855 0, transparent 50%), radial-gradient(circle at 100% 100%, #18A0A044 0, transparent 50%)" }}
        />
        <span className="relative inline-flex w-fit items-center gap-2.5 rounded-full bg-white py-1 pl-1.5 pr-3.5">
          <Image src="/food-bundles-logo.png" alt="" width={28} height={28} className="h-7 w-auto" priority />
          <span className="fb-display text-[15px] font-bold tracking-tight text-[#0B2E1F]">Food Bundles</span>
        </span>
        <div className="relative">
          <p className="m-0 text-[13px] font-bold uppercase tracking-[1.4px] text-[#7CF2A6]">Trader portal</p>
          <h2 className="fb-display m-0 mt-3 text-[40px] font-bold leading-[1.02] tracking-[-1px]">Welcome back.</h2>
          <p className="m-0 mt-4 max-w-[340px] text-[16px] leading-relaxed text-[#E4F5EA]">
            Give credit to Food Bundles customers, follow your vouchers and earn commission on every order.
          </p>
        </div>
        <p className="relative m-0 text-[13px] text-white/60">curuza.africa · Food Bundles</p>
      </div>

      <div className="w-full p-7 sm:p-10">
        {!isBackendAvailable && (
          <div className="mb-4 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
            {backendMessage}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <h2 className="fb-display m-0 text-[28px] font-bold tracking-[-0.6px] text-[#0B2E1F]">Sign in</h2>
        <p className="m-0 mb-6 mt-1 text-[15px] text-[#4A6358]">Use your email, TIN number or phone.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              type="text"
              name="identifier"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (identifierError) setIdentifierError("");
              }}
              placeholder="Email, TIN number or phone"
              aria-label="Email, TIN number or phone"
              autoComplete="username"
              className={`h-12 rounded-xl border bg-white px-4 text-[15px] text-[#0B2E1F] placeholder:text-[#7A8E83] focus-visible:border-[#00A43A] focus-visible:ring-2 focus-visible:ring-[#00A43A]/25 ${
                identifierError ? "border-red-500" : "border-[#DCE6DF]"
              }`}
              disabled={!isBackendAvailable || isLoading}
            />
            {identifierError && (
              <p className="text-red-600 text-xs mt-1">{identifierError}</p>
            )}
          </div>

          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              name="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError("");
              }}
              placeholder="Password"
              aria-label="Password"
              autoComplete="current-password"
              className={`pr-12 h-12 rounded-xl border bg-white px-4 text-[15px] text-[#0B2E1F] placeholder:text-[#7A8E83] focus-visible:border-[#00A43A] focus-visible:ring-2 focus-visible:ring-[#00A43A]/25 ${
                passwordError ? "border-red-500" : "border-[#DCE6DF]"
              }`}
              disabled={!isBackendAvailable || isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-full text-[#4A6358] hover:text-[#0B2E1F] cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            {passwordError && (
              <p className="text-red-600 text-xs mt-1">{passwordError}</p>
            )}
          </div>

          <div className="flex justify-between items-center">
            <label className="flex items-center text-[13px] text-[#4A6358]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#DCE6DF] accent-[#00A43A]"
              />
              <span className="ml-2 text-[14px]">Remember me</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-[14px] font-bold text-[#007A35] hover:text-[#0B2E1F]"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0B2E1F] text-[16px] font-bold text-white transition-colors hover:bg-[#0F5C36] disabled:opacity-60 cursor-pointer"
            disabled={isLoading || !isBackendAvailable}
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F9F7] px-4 py-10 sm:px-8">
      <h1 className="sr-only">Food Bundles trader portal: sign in</h1>
      <LoginForm />
    </div>
  );
}

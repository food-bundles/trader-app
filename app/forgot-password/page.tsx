/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { authService } from "@/app/services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await authService.forgotPassword(email);
      setMessage(response.message);
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send reset email");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F9F7] px-4 py-10 sm:px-8">
      <div>
        <div className="w-full max-w-md rounded-[24px] bg-white p-7 shadow-[0_40px_80px_-30px_#0B2E1F66] sm:p-10">
          <p className="m-0 mb-2 text-[13px] font-bold uppercase tracking-[1.4px] text-[#00A43A]">Trader portal</p>
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 rounded-xl border border-[#BFE6CB] bg-[#EFFAF3] px-4 py-3 text-sm text-[#007A35]">
              {message}
            </div>
          )}

          <h1 className="fb-display m-0 text-[28px] font-bold tracking-[-0.6px] text-[#0B2E1F]">
            Reset your password
          </h1>

          <p className="m-0 mb-6 mt-1 text-[15px] text-[#4A6358]">
            Enter your email address and we&#39;ll send you a link to reset your password.
          </p>

          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                  className="h-12 rounded-xl border-[#DCE6DF] px-4 text-[15px] text-[#0B2E1F] focus-visible:border-[#00A43A] focus-visible:ring-2 focus-visible:ring-[#00A43A]/25"
                  disabled={isLoading}
                  required
                />
              </div>

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0B2E1F] text-[16px] font-bold text-white transition-colors hover:bg-[#0F5C36] disabled:opacity-60 cursor-pointer"
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoading ? "Sending…" : "Send reset link"}
              </button>
            </form>
          ) : (
            <div className="text-center">
              <p className="text-[14px] text-[#4A6358] mb-4">
                Check your email for the password reset link.
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-[14px] font-bold text-[#007A35] hover:text-[#0B2E1F]"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
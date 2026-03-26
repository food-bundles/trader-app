/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import createAxiosClient from "@/app/hooks/axiosClient";

export default function AgreementCheckbox() {
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAccept = async () => {
    if (!agreed) return;
    setIsLoading(true);
    setError("");

    try {
      const axiosClient = createAxiosClient();
      await axiosClient.post("/traders/agreement/accept");

      // Also set cookie so middleware doesn't re-check on same session
      document.cookie = "traderAgreementAccepted=true; path=/; max-age=31536000";
      localStorage.setItem("traderAgreementAccepted", "true");

      window.location.href = "/";
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to accept agreement. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4 bg-white p-3 sm:p-4 rounded-lg shadow-sm">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <label className="flex items-start space-x-2 sm:space-x-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 sm:mt-1 rounded border-2 border-border flex-shrink-0"
        />
        <span className="text-xs sm:text-sm leading-relaxed">
          I have read and agree to the terms and conditions of the Digital Food
          Store Owner Agreement.
        </span>
      </label>

      <button
        onClick={handleAccept}
        disabled={!agreed || isLoading}
        className="w-full bg-green-600 text-white py-2.5 sm:py-2 px-4 text-sm sm:text-base rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {isLoading ? "Saving..." : "Accept Agreement"}
      </button>
    </div>
  );
}

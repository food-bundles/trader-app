"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { setToken } from "../hooks/axiosClient";

/**
 * Arriving from the Food Bundles website: /session#token=…
 * The session is in the #fragment, which browsers never send to a server or
 * write to logs. The backend must confirm it belongs to a trader before it's stored.
 */
export default function SessionPage() {
  const [error, setError] = useState("");

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    // Drop the token from the address bar and history right away
    window.history.replaceState({}, "", window.location.pathname);

    const open = async () => {
      if (!token) throw new Error("This link is incomplete. Please log in.");
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Your session could not be opened. Please log in again.");
      const me = await res.json();
      const user = me.user ?? me.data?.user;
      if (user?.role !== "TRADER") throw new Error("This portal is for traders only.");
      setToken(token);
      localStorage.setItem("user", JSON.stringify(user));
      window.location.replace("/");
    };

    open().catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F6F9F7] px-4 text-center">
      {error ? (
        <>
          <p role="alert" className="m-0 text-[16px] text-[#0B2E1F]">{error}</p>
          <a href="/login" className="inline-flex h-12 items-center rounded-full bg-[#0B2E1F] px-6 font-bold text-white">
            Log in
          </a>
        </>
      ) : (
        <>
          <Loader2 className="h-6 w-6 animate-spin text-[#00A43A]" aria-hidden />
          <p className="m-0 text-[15px] text-[#4A6358]">Opening your dashboard…</p>
        </>
      )}
    </div>
  );
}

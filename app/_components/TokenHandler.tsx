"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export function TokenHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = searchParams.get("token");
    
    if (token) {
      // Save token to localStorage
      localStorage.setItem("auth-token", token);
      
      // Save token to cookies
      document.cookie = `auth-token=${token}; path=/; max-age=86400; SameSite=Lax`;
      
      // Remove token from URL
      router.replace("/");
    }
  }, [searchParams, router]);

  return null;
}

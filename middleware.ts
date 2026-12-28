/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const token = req.cookies.get("auth-token")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    const decoded: any = jwt.decode(token);

    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      const userData = await response.json();
      const userRole = userData.user?.role || userData.data?.user?.role;

      if (userRole !== "TRADER") {
        return NextResponse.redirect(new URL("/login", req.url));
      }

      if (pathname !== "/agreement") {
        // Check backend for agreement status (source of truth)
        const agreementRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/traders/agreement/status`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (agreementRes.ok) {
          const agreementData = await agreementRes.json();
          if (!agreementData?.data?.agreed) {
            return NextResponse.redirect(new URL("/agreement", req.url));
          }
        } else {
          return NextResponse.redirect(new URL("/agreement", req.url));
        }
      }
    } else {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  } catch (error) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: [
    "/((?!login|session|forgot-password|agreement|api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

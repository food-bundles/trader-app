/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const tokenParam = req.nextUrl.searchParams.get('token');

  // If token is in URL parameter, allow the request to proceed
  // The client-side will handle saving to localStorage and cookies
  if (tokenParam) {
    const response = NextResponse.next();
    response.cookies.set('auth-token', tokenParam, {
      path: '/',
      maxAge: 86400,
      httpOnly: false,
      sameSite: 'lax',
    });
    return response;
  }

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
    "/((?!login|forgot-password|agreement|api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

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
    const loginUrl = process.env.NEXT_PUBLIC_FOOD_APP_URL as string;
    return NextResponse.redirect(new URL(loginUrl, req.url));
  }

  try {
    const decoded: any = jwt.decode(token);

    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      const loginUrl = process.env.NEXT_PUBLIC_TRADER_APP_URL as string;
      return NextResponse.redirect(new URL(loginUrl, req.url));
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
        const homeUrl = process.env.NEXT_PUBLIC_TRADER_APP_URL as string;
        return NextResponse.redirect(new URL(homeUrl, req.url));
      }

      if (pathname !== "/agreement") {
        const agreementAccepted = req.cookies.get("traderAgreementAccepted")?.value === "true";
        if (!agreementAccepted) {
          return NextResponse.redirect(new URL("/agreement", req.url));
        }
      }
    } else {
      const loginUrl = process.env.NEXT_PUBLIC_TRADER_APP_URL as string;
      return NextResponse.redirect(new URL(loginUrl, req.url));
    }

    return NextResponse.next();
  } catch (error) {
    const loginUrl = process.env.NEXT_PUBLIC_TRADER_APP_URL as string;
    return NextResponse.redirect(new URL(loginUrl, req.url));
  }
}

export const config = {
  matcher: [
    "/((?!agreement|api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

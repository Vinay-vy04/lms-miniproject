import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

interface DecodedToken {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "INSTRUCTOR";
  exp?: number;
}

function parseToken(token: string): DecodedToken | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("lms_token")?.value;
  const user = token ? parseToken(token) : null;

  // 1. Role Protection for Student routes
  if (pathname.startsWith("/student")) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== "STUDENT" && !pathname.includes("/courses/")) {
      return NextResponse.redirect(new URL("/instructor/dashboard", request.url));
    }
  }

  // 2. Role Protection for Instructor routes
  if (pathname.startsWith("/instructor")) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== "INSTRUCTOR") {
      return NextResponse.redirect(new URL("/student/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/student/:path*",
    "/instructor/:path*",
  ],
};

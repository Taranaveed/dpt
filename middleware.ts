import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/forgot-password"];

function isAuthPath(path: string) {
  return AUTH_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
}

function dashboardForRole(role: string | undefined) {
  if (role === "DOCTOR") return "/doctor/dashboard";
  if (role === "ADMIN") return "/admin/dashboard";
  return "/";
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (token && isAuthPath(path)) {
      return NextResponse.redirect(new URL(dashboardForRole(token.role as string), req.url));
    }

    if (path.startsWith("/doctor") && token?.role !== "DOCTOR") {
      return NextResponse.redirect(new URL("/auth/login?error=unauthorized", req.url));
    }

    if (path.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/auth/login?error=unauthorized", req.url));
    }

    if (path.startsWith("/patient") && token?.role !== "PATIENT") {
      return NextResponse.redirect(new URL("/auth/login?error=unauthorized", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        if (isAuthPath(path)) return true;
        return !!token;
      },
    },
    pages: {
      signIn: "/auth/register",
    },
  }
);

export const config = {
  matcher: [
    "/((?!api/auth|api/stripe/webhook|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};

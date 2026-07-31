import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./i18n/config";
import { auth } from "./lib/auth";
import { NextResponse } from "next/server";

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localeDetection: true,
});

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const firstSegment = pathname.split("/")[1];
  const hasLocale = locales.includes(firstSegment as (typeof locales)[number]);
  const locale = hasLocale ? firstSegment : defaultLocale;
  const pathWithoutLocale = hasLocale
    ? pathname.replace(`/${locale}`, "") || "/"
    : pathname;

  // Public routes that don't need auth
  const publicRoutes = [
    "/",
    "/products",
    "/vip",
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/terms",
    "/privacy",
    "/checkout/success",
    "/checkout/cancel",
  ];

  const isPublicRoute = publicRoutes.some((route) => {
    if (route === "/") return pathWithoutLocale === "/";
    return pathWithoutLocale.startsWith(route);
  });

  // API routes
  const isApiRoute = pathname.startsWith("/api");

  // Static files
  const isStaticFile = pathname.includes(".");

  if (isPublicRoute || isApiRoute || isStaticFile) {
    return intlMiddleware(req);
  }

  // Check if user is authenticated
  if (!req.auth) {
    const loginUrl = new URL(`/${locale}/auth/login`, req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const userRole = req.auth.user?.role;

  // Admin routes - require ADMIN or STAFF
  if (pathWithoutLocale.startsWith("/admin")) {
    if (userRole !== "ADMIN" && userRole !== "STAFF") {
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, req.url));
    }

    // ADMIN-only routes
    const adminOnlyRoutes = ["/admin/users", "/admin/orders", "/admin/settings"];
    const isAdminOnlyRoute = adminOnlyRoutes.some((route) =>
      pathWithoutLocale.startsWith(route)
    );

    if (isAdminOnlyRoute && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL(`/${locale}/admin`, req.url));
    }
  }

  // Dashboard routes - require any authenticated user
  if (pathWithoutLocale.startsWith("/dashboard")) {
    // All authenticated users can access dashboard
  }

  return intlMiddleware(req);
});

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};

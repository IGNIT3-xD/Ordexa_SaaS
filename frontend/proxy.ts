import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";

// Initialize the next-intl proxy
const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Check for the refresh cookie. The access token (and its cookie) only
  // lives 15 minutes, so gating on it would bounce every session to login on
  // the first post-expiry navigation — before the client can silent-refresh.
  // The httpOnly refresh cookie (7 days) is the session signal; the backend
  // still verifies the JWT on every API call.
  const hasRefreshCookie = request.cookies.has("refreshToken");

  // 2. Define which paths require authentication
  const isProtectedPath =
    pathname.includes("/dashboard") ||
    pathname.includes("/onboarding") ||
    pathname.includes("/profile");

  // OAuth providers redirect back from a different origin, so the auth cookie
  // may be withheld on that top-level navigation (SameSite). Let this route
  // render; its API calls will still carry the cookie and handle auth.
  const isOAuthReturn =
    /\/dashboard\/[^/]+\/settings\/integrations\/?$/.test(pathname);

  // 3. Define which paths are for guests only (like login/register)
  const isAuthPath =
    pathname.includes("/login") ||
    pathname.includes("/register") ||
    pathname.includes("/verify-email") ||
    pathname.includes("/forget-password") ||
    pathname.includes("/verify-reset-password-code") ||
    pathname.includes("/reset-password")

  // 4. Extract the locale from the URL (e.g., "/en/dashboard" -> "en")
  const segment = pathname.split("/")[1];
  const hasLocale = routing.locales.includes(segment as never);
  const locale = hasLocale ? segment : routing.defaultLocale;

  // 5. Authentication Guard Logic
  if (isProtectedPath && !hasRefreshCookie && !isOAuthReturn) {
    // If trying to access dashboard without a session, redirect to login
    return NextResponse.redirect(
      new URL(`/${locale}/auth/login`, request.url)
    );
  }

  if (isAuthPath && hasRefreshCookie) {
    // If trying to access login/register while already logged in, redirect to dashboard
    return NextResponse.redirect(
      new URL(`/${locale}/dashboard`, request.url)
    );
  }

  // 6. Let next-intl handle the locale routing for all other paths.
  // Auth pages must never be cached/restored from bfcache, otherwise the
  // browser Back button can resurrect a stale login page after sign-in.
  const response = intlMiddleware(request);
  if (isAuthPath) {
    response.headers.set(
      "Cache-Control",
      "private, no-cache, no-store, max-age=0"
    );
  }
  return response;
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};

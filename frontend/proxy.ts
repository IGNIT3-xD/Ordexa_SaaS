import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";

// Initialize the next-intl proxy
const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Check for the presence of the auth cookie
  const hasAuthCookie = request.cookies.has("accessToken");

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
  if (isProtectedPath && !hasAuthCookie && !isOAuthReturn) {
    // If trying to access dashboard without auth, redirect to login
    return NextResponse.redirect(
      new URL(`/${locale}/auth/login`, request.url)
    );
  }

  if (isAuthPath && hasAuthCookie) {
    // If trying to access login/register while already logged in, redirect to dashboard
    return NextResponse.redirect(
      new URL(`/${locale}/dashboard`, request.url)
    );
  }

  // 6. Let next-intl handle the locale routing for all other paths
  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};

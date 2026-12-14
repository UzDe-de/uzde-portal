
import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getPublishedMarketListingByPublicKey } from "@/lib/market/market-repository";
import { marketPublicKey } from "@/lib/market/market-public-key";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const RAILWAY_HOSTNAME =
  "vatandoshlar-portal-production.up.railway.app";

const OLD_HOSTNAME = "vatandoshlar.de";

const CANONICAL_HOSTNAME = "uzde.de";

type AppLocale = (typeof routing.locales)[number];

function resolveLocale(pathname: string): AppLocale {
  const localeCandidate = pathname.split("/").filter(Boolean)[0];

  if (routing.locales.includes(localeCandidate as AppLocale)) {
    return localeCandidate as AppLocale;
  }

  return routing.defaultLocale;
}

function getInternalPathname(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  const hasLocalePrefix = routing.locales.includes(
    firstSegment as AppLocale,
  );

  if (!hasLocalePrefix) {
    return pathname;
  }

  const internalSegments = segments.slice(1);

  return internalSegments.length
    ? `/${internalSegments.join("/")}`
    : "/";
}

function isAdminPath(pathname: string): boolean {
  const internalPathname = getInternalPathname(pathname);

  return (
    internalPathname === "/admin" ||
    internalPathname.startsWith("/admin/")
  );
}

export default auth(async (request) => {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();

  if (
    forwardedHost === RAILWAY_HOSTNAME ||
    forwardedHost === OLD_HOSTNAME
  ) {
    const canonicalUrl = request.nextUrl.clone();

    canonicalUrl.protocol = "https:";
    canonicalUrl.hostname = CANONICAL_HOSTNAME;
    canonicalUrl.port = "";

    return NextResponse.redirect(canonicalUrl, 308);
  }

  const pathname = request.nextUrl.pathname;

  if (
    isAdminPath(pathname) &&
    request.auth?.user?.role !== "admin"
  ) {
    const locale = resolveLocale(pathname);
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = getPathname({
      locale,
      href: "/login",
    });

    loginUrl.search = "";

    return NextResponse.redirect(loginUrl);
  }

  if (request.method === "GET" || request.method === "HEAD") {
    const match = getInternalPathname(pathname).match(/^\/market\/([^/]+)\/?$/);
    const key = match?.[1];
    if (key && (/^[1-9]\d{0,17}$/.test(key) || /-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key))) {
      const listing = await getPublishedMarketListingByPublicKey(key);
      if (listing) {
        const target = marketPublicKey(listing);
        if (target !== key) {
          const url = request.nextUrl.clone();
          url.pathname = `/${resolveLocale(pathname)}/market/${target}`;
          return NextResponse.redirect(url, 308);
        }
      }
    }
  }

  return handleI18nRouting(request);
});

export const config = {
  matcher: [
    "/",
    "/(uz|de)/:path*",
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};

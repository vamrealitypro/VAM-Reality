import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createPublicClient } from "@/lib/supabase/public";
import { getStoredProjectSlug } from "@/lib/project-slugs";

const contentSecurityPolicyHeader = "Content-Security-Policy-Report-Only";

function createContentSecurityPolicy(nonce: string) {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' https://www.googletagmanager.com${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://www.vamreality.pro https://*.supabase.co https://images.unsplash.com",
    "font-src 'self' data:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://stats.g.doubleclick.net",
    "media-src 'self' blob: https://*.supabase.co",
    "frame-src 'self'"
  ].join("; ");
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(randomUUID()).toString("base64");
  const cspHeader = createContentSecurityPolicy(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);
  const response = NextResponse.next({
    request: { headers: requestHeaders }
  });
  response.headers.set(contentSecurityPolicyHeader, cspHeader);

  if (
    request.nextUrl.pathname === "/privacy-policy" &&
    process.env.NODE_ENV !== "development"
  ) {
    const unavailableResponse = new NextResponse(null, { status: 404 });
    unavailableResponse.headers.set(contentSecurityPolicyHeader, cspHeader);
    unavailableResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
    return unavailableResponse;
  }

  if (request.nextUrl.pathname.startsWith("/work/")) {
    const slug = decodeURIComponent(request.nextUrl.pathname.slice("/work/".length));
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", getStoredProjectSlug(slug))
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error(`Failed to verify public project route "${slug}":`, error.message);
      throw new Error("The requested project route could not be verified.");
    }
    if (!data) {
      const notFoundResponse = NextResponse.next({
        request: { headers: requestHeaders },
        status: 404
      });
      notFoundResponse.headers.set(contentSecurityPolicyHeader, cspHeader);
      return notFoundResponse;
    }
    return response;
  }

  if (!request.nextUrl.pathname.startsWith("/admin")) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder-anon-key",
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        }
      }
    }
  );
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user && request.nextUrl.pathname.startsWith("/admin") && request.nextUrl.pathname !== "/admin/login") {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    const redirectResponse = NextResponse.redirect(loginUrl);
    redirectResponse.headers.set(contentSecurityPolicyHeader, cspHeader);
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" }
      ]
    }
  ]
};

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createPublicClient } from "@/lib/supabase/public";
import { getStoredProjectSlug } from "@/lib/project-slugs";

export async function proxy(request: NextRequest) {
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
    if (!data) return NextResponse.next({ status: 404 });
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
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
    return NextResponse.redirect(loginUrl);
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/work/:slug"]
};

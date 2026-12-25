import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getAppMode, getSupabasePublicKey, getSupabaseUrl } from "@/lib/config";

const PROTECTED_PREFIXES = ["/student", "/partner", "/mentor", "/admin"];
const PUBLIC_AUTH_PAGES = [
  "/student/login",
  "/student/register",
  "/partner/login",
  "/mentor/login",
  "/admin/login",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/callback",
];

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;

  const url = getSupabaseUrl();
  const key = getSupabasePublicKey();
  const isProd = getAppMode() === "production";

  // Refresh Supabase session cookies when configured
  let user: { id: string; email?: string } | null = null;
  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    user = data.user ? { id: data.user.id, email: data.user.email } : null;
  }

  // Block demo launcher in production mode
  if (isProd && pathname === "/demo") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protect authenticated workspaces in production mode
  if (isProd) {
    const isAuthPage = PUBLIC_AUTH_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    const matchedPrefix = PROTECTED_PREFIXES.find(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (matchedPrefix && !isAuthPage && !user) {
      const loginPath = `${matchedPrefix}/login`;
      const loginUrl = new URL(loginPath, request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

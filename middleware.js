import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { getProfileDestination } from "./lib/profile";

export async function middleware(request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing public Supabase environment variables.");
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  const isPublicPage = [
    "/",
    "/search",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/auth/callback",
    "/api/search",
  ].includes(pathname);
  const isApiRoute = pathname.startsWith("/api/");

  let redirectResponse;

  if (!user && !isPublicPage && !isApiRoute) {
    redirectResponse = NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && pathname === "/dashboard") {
    const destination = await getProfileDestination(supabase, user.id);
    if (destination === "/profile") {
      redirectResponse = NextResponse.redirect(
        new URL(destination, request.url),
      );
    }
  }

  if (redirectResponse) {
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

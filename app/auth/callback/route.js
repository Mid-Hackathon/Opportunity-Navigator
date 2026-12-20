import { NextResponse } from "next/server";
import { getProfileDestination } from "../../../lib/profile";
import { createClient } from "../../../lib/supabase/server";

function redirectToLogin(request) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("error", "google_signin_failed");
  return NextResponse.redirect(loginUrl);
}

export async function GET(request) {
  const code = new URL(request.url).searchParams.get("code");

  if (!code) {
    return redirectToLogin(request);
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return redirectToLogin(request);
    }

    const destination = await getProfileDestination(supabase, user?.id);
    return NextResponse.redirect(new URL(destination, request.url));
  } catch {
    return redirectToLogin(request);
  }
}

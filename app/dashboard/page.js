import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";
import LogoutButton from "./logout-button";

export default async function DashboardPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Suspense
        fallback={
          <section className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
            <p className="text-sm text-slate-600">Loading your dashboard...</p>
          </section>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}

async function DashboardContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <section className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
      <p className="text-sm font-semibold tracking-wide text-emerald-700">
        Opportunity Navigator
      </p>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
        Your dashboard
      </h1>
      <dl className="mt-6 space-y-4">
        <div>
          <dt className="text-sm font-medium text-slate-500">Email</dt>
          <dd className="mt-1 break-all text-slate-900">{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-slate-500">Full name</dt>
          <dd className="mt-1 text-slate-900">
            {error
              ? "Unable to load your profile."
              : profile?.full_name || "Not provided"}
          </dd>
        </div>
      </dl>
      <Link
        className="mt-6 inline-block font-semibold text-emerald-700 underline hover:text-emerald-800"
        href="/progress"
      >
        View your gap analysis progress
      </Link>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <Link
          className="font-semibold text-emerald-700 underline hover:text-emerald-800"
          href="/profile/recommendations"
        >
          My recommendations
        </Link>
        <Link
          className="font-semibold text-emerald-700 underline hover:text-emerald-800"
          href="/profile"
        >
          Edit profile
        </Link>
      </div>
      <div className="mt-8">
        <LogoutButton />
      </div>
    </section>
  );
}

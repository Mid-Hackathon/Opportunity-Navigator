import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import ProfileForm from "./profile-form";

export default function ProfilePage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <Suspense
        fallback={<p className="text-sm text-slate-600">Loading your profile...</p>}
      >
        <ProfileContent />
      </Suspense>
    </main>
  );
}

async function ProfileContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "full_name, education_level, institution, major, cgpa, graduation_year, skills, interests, country, bio",
    )
    .eq("id", user.id)
    .maybeSingle();

  const checks = [
    profile?.full_name,
    profile?.education_level,
    profile?.institution,
    profile?.major,
    profile?.cgpa,
    profile?.graduation_year,
    profile?.country,
    profile?.bio,
    profile?.skills?.length,
    profile?.interests?.length,
  ];
  const percent = Math.round(
    (checks.filter((item) => Boolean(item) || item === 0).length / checks.length) * 100,
  );

  return (
    <section className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
      <p className="text-sm font-semibold tracking-wide text-emerald-700">
        Your profile
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        Tell us about yourself
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        The more complete your profile, the better your recommendations.
      </p>

      <div className="mt-5">
        <div className="mb-1 flex justify-between text-xs font-medium text-slate-600">
          <span>Profile completeness</span>
          <span>{percent}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100">
          <div
            className="h-2 rounded-full bg-emerald-600"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="mt-8">
        <ProfileForm initialProfile={profile} />
      </div>

      <Link
        href="/profile/recommendations"
        className="mt-5 block text-center text-sm font-semibold text-emerald-700 hover:underline"
      >
        View my recommendations →
      </Link>
    </section>
  );
}
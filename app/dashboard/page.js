import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";
import { generateRecommendations } from "../api/recommend/engine";
import LogoutButton from "./logout-button";

function daysUntil(deadline) {
  if (!deadline) return null;
  return Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);
}

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <Suspense
        fallback={<p className="text-sm text-slate-600">Loading your dashboard...</p>}
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}

async function DashboardContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "full_name, education_level, institution, major, cgpa, graduation_year, skills, interests, country, bio",
    )
    .eq("id", user.id)
    .maybeSingle();

  let recommendations = [];
  try {
    recommendations = await generateRecommendations(supabase, user.id);
  } catch {
    recommendations = [];
  }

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

  const firstName = profile?.full_name?.trim().split(" ")[0] || "there";
  const top = recommendations.slice(0, 3);
  const closingSoon = recommendations.filter((item) => {
    const days = daysUntil(item.deadline);
    return days !== null && days >= 0 && days <= 30;
  }).length;

  const stats = [
    { label: "Profile complete", value: `${percent}%` },
    { label: "Matches found", value: recommendations.length },
    { label: "Closing in 30 days", value: closingSoon },
  ];

  const actions = [
    { href: "/search", title: "Search opportunities", text: "Find scholarships and internships" },
    { href: "/profile/recommendations", title: "My recommendations", text: "See all ranked matches" },
    { href: "/profile", title: "Edit profile", text: "Update details or upload your CV" },
    { href: "/progress", title: "Gap analysis", text: "Track how to close your gaps" },
  ];

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-wide text-emerald-700">
            Opportunity Navigator
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {error
              ? "Unable to load your profile."
              : [profile?.education_level, profile?.major, profile?.institution]
                  .filter(Boolean)
                  .join(" · ") || user.email}
          </p>
        </div>

        <LogoutButton />
      </div>

      <div className="mb-8 grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-white p-4 text-center shadow-lg shadow-slate-200/70 sm:p-6"
          >
            <p className="text-2xl font-bold text-emerald-700 sm:text-3xl">{stat.value}</p>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {percent < 100 && (
        <div className="mb-8 rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70">
          <div className="mb-2 flex justify-between text-sm font-medium text-slate-700">
            <span>Finish your profile for better matches</span>
            <Link href="/profile" className="text-emerald-700 hover:underline">
              Complete →
            </Link>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 md:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Top matches for you</h2>
            <Link
              href="/profile/recommendations"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              View all
            </Link>
          </div>

          {top.length === 0 ? (
            <p className="text-sm text-slate-600">
              No matches yet. Add skills and interests to your profile.
            </p>
          ) : (
            <ul className="space-y-4">
              {top.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold capitalize text-slate-500">
                      {item.category}
                    </p>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-600">
                      {[item.organization, item.deadline ? `Deadline ${item.deadline}` : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
                    {Math.round(item.score)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="block rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70 transition hover:-translate-y-0.5"
            >
              <p className="font-semibold text-slate-900">{action.title}</p>
              <p className="mt-1 text-sm text-slate-600">{action.text}</p>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
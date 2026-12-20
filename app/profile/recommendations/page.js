import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { generateRecommendations } from "../../api/recommend/engine";

const CATEGORY_STYLES = {
  scholarship: "bg-emerald-100 text-emerald-800",
  internship: "bg-blue-100 text-blue-800",
  exchange: "bg-amber-100 text-amber-800",
  fellowship: "bg-violet-100 text-violet-800",
  grant: "bg-rose-100 text-rose-800",
  job: "bg-slate-200 text-slate-800",
};

function daysUntil(deadline) {
  if (!deadline) return null;
  return Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);
}

export default function RecommendationsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <Suspense
        fallback={
          <p className="text-sm text-slate-600">Finding your best matches...</p>
        }
      >
        <RecommendationsContent />
      </Suspense>
    </main>
  );
}

async function RecommendationsContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  let recommendations = [];
  let failed = false;
  try {
    recommendations = await generateRecommendations(supabase, user.id);
  } catch {
    failed = true;
  }

  const topScore = recommendations[0] ? Math.round(recommendations[0].score) : 0;
  const closingSoon = recommendations.filter((item) => {
    const days = daysUntil(item.deadline);
    return days !== null && days >= 0 && days <= 30;
  }).length;

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-wide text-emerald-700">
            Opportunity Navigator
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Recommended for you
          </h1>
        </div>
        <Link
          href="/profile"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          Edit profile
        </Link>
      </div>

      {failed && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load recommendations. Please try again.
        </p>
      )}

      {!failed && recommendations.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center shadow-lg shadow-slate-200/70">
          <p className="font-semibold text-slate-900">No matches yet</p>
          <p className="mt-1 text-sm text-slate-600">
            Add more skills and interests to your profile to get recommendations.
          </p>
          <Link
            href="/profile"
            className="mt-4 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Update profile
          </Link>
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="mb-6 grid grid-cols-3 gap-3">
          {[
            { label: "Matches", value: recommendations.length },
            { label: "Top match", value: `${topScore}%` },
            { label: "Closing in 30 days", value: closingSoon },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white p-4 text-center shadow-lg shadow-slate-200/70"
            >
              <p className="text-xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      <ul className="space-y-4">
        {recommendations.map((item) => {
          const days = daysUntil(item.deadline);
          const urgent = days !== null && days >= 0 && days <= 14;
          return (
            <li
              key={item.id}
              className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      #{item.rank}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        CATEGORY_STYLES[item.category] ?? CATEGORY_STYLES.job
                      }`}
                    >
                      {item.category}
                    </span>
                    {urgent && (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                        Closes in {days} {days === 1 ? "day" : "days"}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {[item.organization, item.country, item.funding]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-2xl font-bold text-emerald-700">
                    {Math.round(item.score)}%
                  </p>
                  <p className="text-xs text-slate-500">match</p>
                </div>
              </div>

              <div className="mt-3 h-2 w-full rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-emerald-600"
                  style={{ width: `${Math.round(item.score)}%` }}
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {item.reasons
                  .filter((reason) => !reason.startsWith("Deadline"))
                  .map((reason) => (
                    <span
                      key={reason}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
                    >
                      {reason}
                    </span>
                  ))}
              </div>

              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-slate-600">
                  {item.deadline ? `Deadline: ${item.deadline}` : "No fixed deadline"}
                </span>
                {item.apply_url && (
                  <a
                    href={item.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Apply →
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
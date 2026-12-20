import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { generateRecommendations } from "../../api/recommend/engine";

export default async function RecommendationsPage() {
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

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">
            Recommended for you
          </h1>
          <Link href="/profile" className="text-sm font-medium text-emerald-700 hover:underline">
            Edit profile
          </Link>
        </div>

        {failed && (
          <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            Could not load recommendations. Please try again.
          </p>
        )}

        {!failed && recommendations.length === 0 && (
          <p className="rounded-lg bg-white p-6 text-sm text-slate-600 shadow-sm">
            No matches yet. Add more skills and interests in your profile.
          </p>
        )}

        <ul className="space-y-4">
          {recommendations.map((item) => (
            <li key={item.id} className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-emerald-700">
                    #{item.rank} · {item.category}
                  </p>
                  <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
                  <p className="text-sm text-slate-600">
                    {[item.organization, item.country, item.funding].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
                  {Math.round(item.score)}%
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {item.reasons.map((reason) => (
                  <span key={reason} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                    {reason}
                  </span>
                ))}
              </div>

              {item.apply_url && (
                <a
                  href={item.apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block text-sm font-medium text-emerald-700 hover:underline"
                >
                  Apply / learn more →
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
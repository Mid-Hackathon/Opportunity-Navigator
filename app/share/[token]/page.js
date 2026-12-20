import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createPublicClient } from "../../../lib/supabase/public";

const statusLabels = {
  qualify: "Qualify",
  partial: "Partially qualify",
  not_qualify: "Not qualify",
};

const statusClass = {
  qualify: "bg-emerald-100 text-emerald-800",
  partial: "bg-amber-100 text-amber-900",
  not_qualify: "bg-red-100 text-red-800",
};

export default function SharedEligibilityPage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-4 py-10">
          <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-600">Loading shared result...</p>
          </section>
        </main>
      }
    >
      <SharedEligibilityContent params={params} />
    </Suspense>
  );
}

async function SharedEligibilityContent({ params }) {
  const { token } = await params;
  const supabase = createPublicClient();
  const { data: result, error } = await supabase
    .from("eligibility_results")
    .select(
      "status,match_score,checked_at,opportunities(title,organization,deadline)",
    )
    .eq("share_token", token)
    .eq("is_public", true)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load this shared eligibility result.");
  }

  if (!result || !result.opportunities) {
    notFound();
  }

  const opportunity = result.opportunities;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold tracking-wide text-emerald-700">
          Shared eligibility result
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          {opportunity.title}
        </h1>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-500">Organization</dt>
            <dd className="mt-1 text-slate-900">
              {opportunity.organization || "Not specified"}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Deadline</dt>
            <dd className="mt-1 text-slate-900">
              {opportunity.deadline
                ? new Date(`${opportunity.deadline}T00:00:00Z`).toLocaleDateString(
                    "en",
                    { timeZone: "UTC" },
                  )
                : "Not specified"}
            </dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <span
            className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClass[result.status] || "bg-slate-100 text-slate-800"}`}
          >
            {statusLabels[result.status] || "Eligibility result"}
          </span>
          <span className="text-xl font-bold text-slate-900">
            {Number(result.match_score).toFixed(2)}% match
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Match score"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={Number(result.match_score)}
          className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className="h-full rounded-full bg-emerald-600"
            style={{
              width: `${Math.min(100, Math.max(0, Number(result.match_score)))}%`,
            }}
          />
        </div>
        <p className="mt-5 text-xs text-slate-500">
          Checked{" "}
          {new Date(result.checked_at).toLocaleString("en", {
            timeZone: "UTC",
          })}{" "}
          UTC
        </p>
        <p className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-600">
          This public view shows only the eligibility outcome and opportunity
          details. It does not include the student&apos;s profile information.
        </p>
      </section>
    </main>
  );
}

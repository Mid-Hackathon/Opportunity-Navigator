import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import ProgressTracker from "./progress-tracker";

export default function ProgressPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <section className="mx-auto w-full max-w-4xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
        <Link className="text-sm font-semibold text-emerald-700 hover:text-emerald-800" href="/dashboard">
          ← Dashboard
        </Link>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
          Your progress
        </h1>
        <p className="mt-2 text-slate-600">
          Track improvement steps for the opportunities you have analyzed.
        </p>
        <Suspense
          fallback={<p className="mt-6 text-sm text-slate-600">Loading your progress...</p>}
        >
          <ProgressContent />
        </Suspense>
      </section>
    </main>
  );
}

async function ProgressContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: analyses, error: analysesError } = await supabase
    .from("gap_analyses")
    .select("id, opportunity_id, missing, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (analysesError) {
    return <ProgressError message="Unable to load your gap analyses." />;
  }

  const analysisIds = analyses.map((analysis) => analysis.id);
  const opportunityIds = [...new Set(analyses.map((analysis) => analysis.opportunity_id))];
  const [stepsResult, opportunitiesResult] = await Promise.all([
    analysisIds.length
      ? supabase
          .from("improvement_steps")
          .select("id, gap_analysis_id, title, step_type, resource_url, status")
          .eq("user_id", user.id)
          .in("gap_analysis_id", analysisIds)
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    opportunityIds.length
      ? supabase
          .from("opportunities")
          .select("id, title")
          .in("id", opportunityIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (stepsResult.error || opportunitiesResult.error) {
    return <ProgressError message="Unable to load your progress details." />;
  }

  const titles = new Map(
    opportunitiesResult.data.map((opportunity) => [opportunity.id, opportunity.title]),
  );
  const analysesWithDetails = analyses.map((analysis) => ({
    ...analysis,
    opportunityTitle: titles.get(analysis.opportunity_id) || "Opportunity unavailable",
    steps: stepsResult.data.filter((step) => step.gap_analysis_id === analysis.id),
  }));

  return <ProgressTracker analyses={analysesWithDetails} />;
}

function ProgressError({ message }) {
  return (
    <div className="mt-6">
      <p className="rounded-xl bg-rose-50 p-4 text-rose-800" role="alert">
        {message}
      </p>
    </div>
  );
}

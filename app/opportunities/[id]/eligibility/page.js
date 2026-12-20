import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../lib/supabase/server";
import EligibilityChecker from "./eligibility-checker";

export default function OpportunityEligibilityPage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-4 py-10">
          <section className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-slate-600">Loading opportunity details...</p>
          </section>
        </main>
      }
    >
      <OpportunityEligibilityContent params={params} />
    </Suspense>
  );
}

async function OpportunityEligibilityContent({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: opportunity, error: opportunityError },
    { data: profile, error: profileError },
    { data: result, error: resultError },
  ] = await Promise.all([
    supabase
      .from("opportunities")
      .select("id,title,organization,deadline")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("cgpa,education_level")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("eligibility_results")
      .select("status,match_score,reasons,is_public,share_token,checked_at")
      .eq("user_id", user.id)
      .eq("opportunity_id", id)
      .maybeSingle(),
  ]);

  if (!opportunity && !opportunityError) {
    notFound();
  }

  if (opportunityError || profileError || resultError) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <section className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <p role="alert" className="text-sm text-red-700">
            Unable to load this opportunity or your eligibility information. Please try
            again.
          </p>
        </section>
      </main>
    );
  }

  const missingProfileFields = [];
  if (profile?.cgpa === null || profile?.cgpa === undefined || profile?.cgpa === "") {
    missingProfileFields.push("CGPA");
  }
  if (!profile?.education_level) {
    missingProfileFields.push("education level");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <Link
          href="/search"
          className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          &larr; Back to search
        </Link>
        <p className="mt-6 text-sm font-semibold tracking-wide text-emerald-700">
          Eligibility checker
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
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
        <EligibilityChecker
          opportunityId={opportunity.id}
          initialResult={result}
          missingProfileFields={missingProfileFields}
        />
      </section>
    </main>
  );
}

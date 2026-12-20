import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../lib/supabase/server";
import GapAnalyzer from "./gap-analyzer";

export default function OpportunityGapPage({ params }) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <section className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
            <p className="text-sm text-slate-600">Loading opportunity...</p>
          </section>
        }
      >
        <OpportunityGapContent params={params} />
      </Suspense>
    </main>
  );
}

async function OpportunityGapContent({ params }) {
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
  ] =
    await Promise.all([
      supabase.from("opportunities").select("id, title").eq("id", id).maybeSingle(),
      supabase
        .from("profiles")
        .select("cgpa, education_level")
        .eq("id", user.id)
        .maybeSingle(),
    ]);

  if (opportunityError) {
    return (
      <section className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
        <p className="rounded-xl bg-rose-50 p-4 text-rose-800" role="alert">
          Unable to load this opportunity.
        </p>
      </section>
    );
  }
  if (!opportunity) {
    notFound();
  }

  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
      <Link className="text-sm font-semibold text-emerald-700 hover:text-emerald-800" href="/search">
        ← Back to opportunities
      </Link>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
        Gap analysis: {opportunity.title}
      </h1>
      <GapAnalyzer
        opportunityId={opportunity.id}
        profileLoadError={Boolean(profileError)}
        profileNeedsCompletion={
          Boolean(profileError) ||
          !profile ||
          profile.cgpa === null ||
          profile.cgpa === undefined ||
          !profile.education_level
        }
      />
    </section>
  );
}

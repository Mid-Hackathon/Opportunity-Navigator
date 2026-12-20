import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import CompleteProfileButton from "./complete-profile-button";

export default function ProfilePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Suspense
        fallback={
          <section className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
            <p className="text-sm text-slate-600">Loading your profile...</p>
          </section>
        }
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

  if (!user) {
    redirect("/login");
  }

  return (
    <section className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Complete your profile (coming soon)
      </h1>
      <div className="mt-6">
        <CompleteProfileButton />
      </div>
    </section>
  );
}

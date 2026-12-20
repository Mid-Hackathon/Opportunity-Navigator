import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../lib/supabase/server";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "full_name, education_level, institution, major, cgpa, graduation_year, skills, interests, country, bio",
    )
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">
          Complete your profile
        </h1>
        <p className="mb-6 text-sm text-slate-600">
          We use this to recommend scholarships and internships that fit you.
        </p>
        <ProfileForm initialProfile={profile} />
                <Link
          href="/profile/recommendations"
          className="mt-4 block text-center text-sm font-medium text-emerald-700 hover:underline"
        >
          View my recommendations
        </Link>
      </div>
    </main>
  );
}
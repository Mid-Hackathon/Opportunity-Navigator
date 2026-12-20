"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

export default function CompleteProfileButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function markProfileCompleted() {
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("Unable to verify your account. Please log in again.");
        return;
      }

      const { data: updatedProfile, error: updateError } = await supabase
        .from("profiles")
        .update({ profile_completed: true })
        .eq("id", user.id)
        .select("id")
        .maybeSingle();

      if (updateError || !updatedProfile) {
        setError("Unable to update your profile. Please try again.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to update your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={markProfileCompleted}
        disabled={loading}
        className="rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Updating..." : "Mark profile as completed"}
      </button>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}
    </>
  );
}

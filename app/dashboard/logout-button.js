"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getAuthErrorMessage } from "../../lib/auth-errors";
import { createClient } from "../../lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      const { error: signOutError } = await createClient().auth.signOut();
      if (signOutError) {
        setError(getAuthErrorMessage(signOutError));
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch (signOutError) {
      setError(getAuthErrorMessage(signOutError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Logging out..." : "Log out"}
      </button>
    </div>
  );
}

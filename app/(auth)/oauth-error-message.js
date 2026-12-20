"use client";

import { useSearchParams } from "next/navigation";

export default function OAuthErrorMessage() {
  const searchParams = useSearchParams();

  if (searchParams.get("error") !== "google_signin_failed") {
    return null;
  }

  return (
    <p
      role="alert"
      className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      Google sign-in failed. Please try again.
    </p>
  );
}

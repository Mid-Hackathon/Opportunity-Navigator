"use client";

import { useSearchParams } from "next/navigation";

export default function PasswordUpdatedMessage() {
  const searchParams = useSearchParams();

  if (searchParams.get("passwordUpdated") !== "1") {
    return null;
  }

  return (
    <p
      role="status"
      className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
    >
      Your password has been updated. Please log in.
    </p>
  );
}

"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const statusLabels = {
  qualify: "Qualify",
  partial: "Partially qualify",
  not_qualify: "Not qualify",
};

const requirementLabels = {
  min_cgpa: "Minimum CGPA",
  degree_level: "Degree level",
  field_of_study: "Field of study",
  skill: "Skill",
  language: "Language",
  nationality: "Nationality",
  max_age: "Maximum age",
  document: "Document",
  experience: "Experience",
  other: "Other",
};

function formatCheckedAt(value) {
  if (!value) {
    return "";
  }

  return `${new Date(value).toLocaleString("en", { timeZone: "UTC" })} UTC`;
}

function subscribeToLocation() {
  return () => {};
}

function getOrigin() {
  return window.location.origin;
}

export default function EligibilityChecker({
  opportunityId,
  initialResult,
  missingProfileFields,
}) {
  const [result, setResult] = useState(initialResult);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isUpdatingShare, setIsUpdatingShare] = useState(false);
  const origin = useSyncExternalStore(subscribeToLocation, getOrigin, () => "");
  const shareUrl =
    result?.is_public && result.share_token
      ? `${origin}/share/${result.share_token}`
      : "";

  async function checkEligibility() {
    setError("");
    setNotice("");
    setIsChecking(true);

    try {
      const response = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to check eligibility.");
      }

      setResult(data);
    } catch (requestError) {
      setError(requestError.message || "Unable to check eligibility. Please try again.");
    } finally {
      setIsChecking(false);
    }
  }

  async function updateSharing(isPublic) {
    setError("");
    setNotice("");
    setIsUpdatingShare(true);

    try {
      const response = await fetch("/api/eligibility/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId, isPublic }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update sharing settings.");
      }

      setResult((current) => ({ ...current, ...data }));
      if (isPublic) {
        setNotice("Your result is now shareable.");
      } else {
        setNotice("Your result is no longer public.");
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to update sharing settings.");
    } finally {
      setIsUpdatingShare(false);
    }
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice("Share link copied.");
    } catch {
      setError("Could not copy the link. Select and copy it manually.");
    }
  }

  const statusClass = {
    qualify: "bg-emerald-100 text-emerald-800",
    partial: "bg-amber-100 text-amber-900",
    not_qualify: "bg-red-100 text-red-800",
  };

  return (
    <div className="mt-8 border-t border-slate-200 pt-6">
      {missingProfileFields.length > 0 && (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Your profile is missing {missingProfileFields.join(" and ")}.{" "}
          <Link href="/profile" className="font-semibold underline">
            Complete your profile
          </Link>{" "}
          for a more accurate check.
        </p>
      )}

      <button
        type="button"
        onClick={checkEligibility}
        disabled={isChecking}
        className="rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isChecking ? "Checking..." : "Check my eligibility"}
      </button>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 text-sm text-emerald-800">
          {notice}
        </p>
      )}

      {result && (
        <section className="mt-8" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">Your result</h2>
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClass[result.status] || "bg-slate-100 text-slate-800"}`}
            >
              {statusLabels[result.status] || "Eligibility result"}
            </span>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-slate-700">Match score</span>
              <span className="font-semibold text-slate-900">
                {Number(result.match_score).toFixed(2)}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Match score"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={Number(result.match_score)}
              className="h-3 overflow-hidden rounded-full bg-slate-200"
            >
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${Math.min(100, Math.max(0, Number(result.match_score)))}%` }}
              />
            </div>
          </div>

          {result.note && <p className="mt-4 text-sm text-slate-700">{result.note}</p>}

          {result.reasons?.length > 0 && (
            <ul className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200">
              {result.reasons.map((reason, index) => {
                const isManual = reason.met === null;
                const icon = isManual ? "?" : reason.met ? "✓" : "×";
                const iconClass = isManual
                  ? "bg-slate-100 text-slate-700"
                  : reason.met
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-800";

                return (
                  <li
                    key={`${reason.req}-${index}`}
                    className="flex gap-3 p-4"
                  >
                    <span
                      aria-label={isManual ? "Manual check" : reason.met ? "Met" : "Not met"}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${iconClass}`}
                    >
                      {icon}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {requirementLabels[reason.req] || reason.req}
                          {reason.req_value ? `: ${reason.req_value}` : ""}
                        </h3>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                          {reason.mandatory ? "Mandatory" : "Optional"}
                        </span>
                        {isManual && (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                            Manual check
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{reason.note}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-4 text-xs text-slate-500">
            Last checked: {formatCheckedAt(result.checked_at)}
          </p>

          <div className="mt-6 border-t border-slate-200 pt-5">
            {result.is_public ? (
              <>
                <button
                  type="button"
                  onClick={() => updateSharing(false)}
                  disabled={isUpdatingShare}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  {isUpdatingShare ? "Updating..." : "Unshare"}
                </button>
                {shareUrl && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      aria-label="Shareable result link"
                      readOnly
                      value={shareUrl}
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={copyShareLink}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Copy link
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => updateSharing(true)}
                disabled={isUpdatingShare}
                className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60"
              >
                {isUpdatingShare ? "Updating..." : "Share result"}
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

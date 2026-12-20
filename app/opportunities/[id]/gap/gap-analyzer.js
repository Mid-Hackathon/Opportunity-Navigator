"use client";

import Link from "next/link";
import { useState } from "react";

function RequirementList({ title, requirements, manual = false }) {
  if (!requirements.length) return null;

  return (
    <section className="mt-7">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <ul className="mt-3 space-y-3">
        {requirements.map((item, index) => (
          <li
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            key={`${item.req_type}-${item.req_value}-${index}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-slate-900">
                {item.description || `${item.req_type}: ${item.req_value}`}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  item.is_mandatory
                    ? "bg-rose-100 text-rose-800"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {item.is_mandatory ? "Mandatory" : "Optional"}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {manual ? "Please verify manually" : item.note}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Progress({ steps }) {
  const total = steps.length;
  const done = steps.filter((step) => step.status === "done").length;
  const percentage = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="mt-7">
      <div className="mb-2 flex justify-between text-sm text-slate-600">
        <span>Improvement progress</span>
        <span>{percentage}%</span>
      </div>
      <div
        aria-label={`Improvement progress: ${percentage}%`}
        aria-valuemax="100"
        aria-valuemin="0"
        aria-valuenow={percentage}
        className="h-3 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function GapAnalyzer({
  opportunityId,
  profileLoadError,
  profileNeedsCompletion,
}) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Unable to analyze your gaps.");
      }
      setResult(payload);
    } catch (requestError) {
      setError(requestError.message || "Unable to analyze your gaps.");
    } finally {
      setLoading(false);
    }
  }

  async function updateStep(stepId, status) {
    setError("");
    try {
      const response = await fetch(`/api/gap/steps/${stepId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Unable to update this step.");
      }
      setResult((current) => ({
        ...current,
        steps: current.steps.map((step) =>
          step.id === stepId ? payload.step : step,
        ),
      }));
    } catch (requestError) {
      setError(requestError.message || "Unable to update this step.");
    }
  }

  return (
    <div className="mt-6">
      {profileNeedsCompletion && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          {profileLoadError
            ? "Unable to load your profile. "
            : "Add your CGPA and education level to your "}
          <Link className="font-semibold underline" href="/profile">
            profile
          </Link>{" "}
          {profileLoadError ? "to review it." : "for a more complete analysis."}
        </p>
      )}
      <button
        className="mt-6 rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={loading}
        onClick={analyze}
        type="button"
      >
        {loading ? "Analyzing..." : "Analyze my gaps"}
      </button>
      {error && (
        <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800" role="alert">
          {error}
        </p>
      )}
      {result && (
        <>
          {result.profileNeedsCompletion && !profileNeedsCompletion && (
            <p className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Add your CGPA and education level to your{" "}
              <Link className="font-semibold underline" href="/profile">
                profile
              </Link>{" "}
              for a more complete analysis.
            </p>
          )}
          {result.missing.length === 0 && (
            <p className="mt-6 rounded-xl bg-emerald-50 p-4 font-medium text-emerald-900">
              No gaps found, you meet all checkable requirements
            </p>
          )}
          <RequirementList
            title="Requirements to improve"
            requirements={result.missing}
          />
          <RequirementList
            manual
            title="Requirements to verify manually"
            requirements={result.manual}
          />
          <Progress steps={result.steps} />
          <section className="mt-7">
            <h2 className="text-lg font-semibold text-slate-900">
              Improvement steps
            </h2>
            {result.steps.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">No improvement steps to track.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {result.steps.map((step) => (
                  <li
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                    key={step.id}
                  >
                    <div>
                      <p className="font-medium text-slate-900">{step.title}</p>
                      {step.resource_url && (
                        <a
                          className="mt-1 inline-block text-sm font-semibold text-emerald-700 underline"
                          href={step.resource_url}
                          rel="noreferrer"
                          target="_blank"
                        >
                          Find resources
                        </a>
                      )}
                    </div>
                    <label className="text-sm text-slate-600">
                      Status
                      <select
                        className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                        onChange={(event) => updateStep(step.id, event.target.value)}
                        value={step.status}
                      >
                        <option value="todo">To do</option>
                        <option value="in_progress">In progress</option>
                        <option value="done">Done</option>
                      </select>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <Link className="mt-7 inline-block font-semibold text-emerald-700 underline" href="/progress">
            View all progress
          </Link>
        </>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";

export default function ProgressTracker({ analyses: initialAnalyses }) {
  const [analyses, setAnalyses] = useState(initialAnalyses);
  const [error, setError] = useState("");

  async function updateStep(analysisId, stepId, status) {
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

      setAnalyses((current) =>
        current.map((analysis) =>
          analysis.id === analysisId
            ? {
                ...analysis,
                steps: analysis.steps.map((step) =>
                  step.id === stepId ? payload.step : step,
                ),
              }
            : analysis,
        ),
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to update this step.");
    }
  }

  if (!analyses.length) {
    return (
      <p className="mt-6 rounded-xl bg-slate-50 p-4 text-slate-600">
        No gap analyses yet.{" "}
        <Link className="font-semibold text-emerald-700 underline" href="/search">
          Browse opportunities
        </Link>{" "}
        to get started.
      </p>
    );
  }

  return (
    <div className="mt-7 space-y-6">
      {error && (
        <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800" role="alert">
          {error}
        </p>
      )}
      {analyses.map((analysis) => {
        const total = analysis.steps.length;
        const done = analysis.steps.filter((step) => step.status === "done").length;
        const percentage = total ? Math.round((done / total) * 100) : 0;

        return (
          <article className="rounded-xl border border-slate-200 p-5" key={analysis.id}>
            <Link
              className="text-lg font-semibold text-slate-900 hover:text-emerald-700"
              href={`/opportunities/${analysis.opportunity_id}/gap`}
            >
              {analysis.opportunityTitle}
            </Link>
            <div className="mb-2 mt-4 flex justify-between text-sm text-slate-600">
              <span>{done} of {total} steps complete</span>
              <span>{percentage}%</span>
            </div>
            <div
              aria-label={`Progress for ${analysis.opportunityTitle}: ${percentage}%`}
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
            {analysis.steps.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {analysis.steps.map((step) => (
                  <li
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                    key={step.id}
                  >
                    <div>
                      <p className="font-medium text-slate-900">{step.title}</p>
                      {step.resource_url && (
                        <a
                          className="text-sm font-semibold text-emerald-700 underline"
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
                        onChange={(event) =>
                          updateStep(analysis.id, step.id, event.target.value)
                        }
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
            ) : (
              <p className="mt-4 text-sm text-slate-600">No improvement steps to track.</p>
            )}
          </article>
        );
      })}
    </div>
  );
}

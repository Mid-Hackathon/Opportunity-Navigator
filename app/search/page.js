"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const EXAMPLES = [
  "europe mein fully funded masters",
  "phd scholarship in china",
  "masters in germany",
  "scholarships for computer science",
];

function daysLeft(deadline) {
  if (!deadline) return null;
  const end = new Date(`${deadline}T23:59:59`);
  return Math.ceil((end - new Date()) / (1000 * 60 * 60 * 24));
}

const fieldClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [category, setCategory] = useState("");
  const [fundedOnly, setFundedOnly] = useState(false);
  const [includeClosed, setIncludeClosed] = useState(false);
  const [sort, setSort] = useState("relevance");

  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const [savedIds, setSavedIds] = useState([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    fetch("/api/search/saved")
      .then((r) => r.json())
      .then((d) => {
        setLoggedIn(Boolean(d.loggedIn));
        setSavedIds(d.ids || []);
      })
      .catch(() => {});
  }, []);

  async function toggleSave(id) {
    if (!loggedIn) {
      setSaveMsg("Please log in to save opportunities.");
      return;
    }
    setSaveMsg("");
    const isSaved = savedIds.includes(id);
    const res = await fetch("/api/search/saved", {
      method: isSaved ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opportunityId: id }),
    });
    if (res.ok) {
      setSavedIds(
        isSaved ? savedIds.filter((x) => x !== id) : [...savedIds, id]
      );
    } else {
      setSaveMsg("Could not save. Please try again.");
    }
  }

  async function handleSearch(text) {
    const q = typeof text === "string" ? text : query;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("q", q);
      if (level) params.set("level", level);
      if (category) params.set("category", category);
      if (fundedOnly) params.set("funded", "true");
      if (includeClosed) params.set("includeClosed", "true");

      const res = await fetch(`/api/search?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setResults(data.results || []);
      setSummary(data.summary || null);
      setFilters(data.filters || null);
    } catch (e) {
      setError(e.message);
      setResults([]);
      setSummary(null);
      setFilters(null);
    }
    setSearched(true);
    setLoading(false);
  }

  function resetFilters() {
    setLevel("");
    setCategory("");
    setFundedOnly(false);
    setIncludeClosed(false);
    setSort("relevance");
  }

  const shown = [...results];
  if (sort === "deadline") {
    shown.sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.localeCompare(b.deadline);
    });
  }

  const chips = filters
    ? [
        filters.level && `Level: ${filters.level}`,
        filters.category && `Type: ${filters.category}`,
        filters.wantsFunded && "Fully funded",
        ...(filters.keywords || []).map((k) => `#${k}`),
      ].filter(Boolean)
    : [];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto w-full max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-emerald-700">
          Opportunity Navigator
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Search Opportunities
          </h1>
          <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <Link
              href="/dashboard"
              className="text-emerald-700 underline hover:text-emerald-800"
            >
              Dashboard
            </Link>
            <Link
              href="/profile"
              className="text-emerald-700 underline hover:text-emerald-800"
            >
              My profile
            </Link>
            <Link
              href="/progress"
              className="text-emerald-700 underline hover:text-emerald-800"
            >
              My progress
            </Link>
          </nav>
        </div>

        <section className="mt-6 rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="e.g. europe mein fully funded masters"
              className={`${fieldClass} w-full flex-1 py-3 text-base placeholder:text-slate-400`}
            />
            <button
              onClick={() => handleSearch()}
              className="rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Search
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => {
                  setQuery(ex);
                  handleSearch(ex);
                }}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100"
              >
                {ex}
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className={fieldClass}
            >
              <option value="">All levels</option>
              <option value="BS">Bachelors (BS)</option>
              <option value="MS">Masters (MS)</option>
              <option value="PhD">PhD</option>
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={fieldClass}
            >
              <option value="">All types</option>
              <option value="scholarship">Scholarship</option>
              <option value="internship">Internship</option>
              <option value="exchange">Exchange</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={fieldClass}
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="deadline">Sort: Deadline (soonest)</option>
            </select>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={fundedOnly}
                onChange={(e) => setFundedOnly(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              Fully funded only
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={includeClosed}
                onChange={(e) => setIncludeClosed(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              Include closed
            </label>

            <button
              onClick={resetFilters}
              className="text-sm font-semibold text-emerald-700 underline hover:text-emerald-800"
            >
              Reset
            </button>
          </div>
        </section>

        {loading && (
          <p className="mt-5 text-sm text-slate-600">Searching...</p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        {saveMsg && (
          <p className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {saveMsg}
          </p>
        )}

        {chips.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c}
                className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"
              >
                {c}
              </span>
            ))}
          </div>
        )}

        {summary && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
            <b>AI summary:</b> {summary}
          </div>
        )}

        {!loading && searched && !error && shown.length === 0 && (
          <p className="mt-6 text-sm text-slate-600">No results found.</p>
        )}

        {shown.length > 0 && (
          <p className="mt-6 text-sm font-medium text-slate-500">
            {shown.length} results
          </p>
        )}

        {shown.map((opp) => {
          const days = daysLeft(opp.deadline);
          return (
            <article
              key={opp.id}
              className={`mt-4 rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70 sm:p-6 ${
                opp.is_active === false ? "opacity-60" : ""
              }`}
            >
              <h2 className="text-lg font-bold text-slate-900">
                {opp.title}
                {opp.is_active === false && (
                  <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                    Closed
                  </span>
                )}
                {opp.is_active !== false &&
                  days !== null &&
                  days >= 0 &&
                  days <= 30 && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      Closing soon · {days} days left
                    </span>
                  )}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {opp.organization} · {opp.country}
              </p>

              <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-slate-500">Type</dt>
                  <dd className="text-slate-900">{opp.category}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Levels</dt>
                  <dd className="text-slate-900">
                    {(opp.levels || []).join(", ") || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Funding</dt>
                  <dd className="text-slate-900">
                    {opp.funding || "Not specified"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Deadline</dt>
                  <dd className="text-slate-900">
                    {opp.deadline || "Not announced"}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-sm leading-6 text-slate-700">
                {opp.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/opportunities/${opp.id}/eligibility`}
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                  Check eligibility
                </Link>
                <Link
                  href={`/opportunities/${opp.id}/gap`}
                  className="rounded-lg border border-emerald-700 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Gap analysis
                </Link>
                <button
                  onClick={() => toggleSave(opp.id)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {savedIds.includes(opp.id) ? "★ Saved" : "☆ Save"}
                </button>
                {opp.apply_url && (
                  <a
                    href={opp.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-emerald-700 underline hover:text-emerald-800"
                  >
                    Apply / Details →
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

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
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <section className="rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70 sm:p-8">
          <p className="text-sm font-semibold tracking-wide text-emerald-700">
            Opportunity Navigator
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Search Opportunities
          </h1>
<p><Link href="/search/saved">★ My saved</Link></p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="e.g. europe mein fully funded masters"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
            <button
              onClick={() => handleSearch()}
              className="rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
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
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {ex}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">Filters</h2>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="min-w-[9rem] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 sm:flex-none"
            >
              <option value="">All levels</option>
              <option value="BS">Bachelors (BS)</option>
              <option value="MS">Masters (MS)</option>
              <option value="PhD">PhD</option>
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-w-[9rem] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 sm:flex-none"
            >
              <option value="">All types</option>
              <option value="scholarship">Scholarship</option>
              <option value="internship">Internship</option>
              <option value="exchange">Exchange</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="min-w-[10rem] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 sm:flex-none"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="deadline">Sort: Deadline (soonest)</option>
            </select>

            <label className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={fundedOnly}
                onChange={(e) => setFundedOnly(e.target.checked)}
                className="size-4 accent-emerald-700"
              />
              Fully funded only
            </label>

            <label className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={includeClosed}
                onChange={(e) => setIncludeClosed(e.target.checked)}
                className="size-4 accent-emerald-700"
              />
              Include closed
            </label>

            <button
              onClick={resetFilters}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 hover:text-emerald-800"
            >
              Reset
            </button>
          </div>
        </section>

        {loading && (
          <p className="rounded-xl bg-white p-4 text-sm text-slate-600 shadow-sm shadow-slate-200/70">
            Searching...
          </p>
        )}
        {error && (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}
        {saveMsg && (
          <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800" role="status">
            {saveMsg}
          </p>
        )}

        {chips.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 shadow-sm"
              >
                {c}
              </span>
            ))}
          </div>
        )}

        {summary && (
          <section className="rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70 sm:p-6">
            <p className="text-sm font-semibold text-slate-900">AI summary</p>
            <p className="mt-2 leading-6 text-slate-600">{summary}</p>
          </section>
        )}

        {!loading && searched && !error && shown.length === 0 && (
          <p className="rounded-2xl bg-white p-8 text-center text-slate-600 shadow-lg shadow-slate-200/70">
            No results found.
          </p>
        )}

        {shown.length > 0 && (
          <p className="text-sm font-medium text-slate-600">
            {shown.length} results
          </p>
        )}

        {shown.map((opp) => (
          <article
            key={opp.id}
            className={`rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/70 sm:p-6 ${
              opp.is_active === false ? "opacity-60" : ""
            }`}
          >
            <h3 className="text-lg font-semibold leading-6 text-slate-900">
              {opp.title}{" "}
              {opp.is_active === false && (
                <span className="ml-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 align-middle text-xs font-medium text-slate-600">
                  (Closed)
                </span>
              )}
              {opp.is_active !== false &&
                daysLeft(opp.deadline) !== null &&
                daysLeft(opp.deadline) >= 0 &&
                daysLeft(opp.deadline) <= 30 && (
                  <span className="ml-2 inline-flex rounded-full bg-amber-50 px-2 py-0.5 align-middle text-xs font-medium text-amber-800">
                    Closing soon · {daysLeft(opp.deadline)} days left
                  </span>
                )}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {opp.organization} · {opp.country}
            </p>
            <p className="mt-4 text-sm text-slate-700">
              <b className="font-semibold text-slate-900">Type:</b> {opp.category} &nbsp;{" "}
              <b className="font-semibold text-slate-900">Levels:</b>{" "}
              {(opp.levels || []).join(", ") || "-"}
            </p>
            <p className="mt-2 text-sm text-slate-700">
              <b className="font-semibold text-slate-900">Funding:</b>{" "}
              {opp.funding || "Not specified"} &nbsp;{" "}
              <b className="font-semibold text-slate-900">Deadline:</b>{" "}
              {opp.deadline || "Not announced"}
            </p>
            <p className="mt-4 leading-6 text-slate-600">{opp.description}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href={`/opportunities/${opp.id}/eligibility`}
                className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
              >
                Check eligibility
              </Link>
              <Link
                href={`/opportunities/${opp.id}/gap`}
                className="inline-flex items-center justify-center rounded-xl border border-emerald-700 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
              >
                Gap analysis
              </Link>
              <button
                onClick={() => toggleSave(opp.id)}
                className={`inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 ${
                  savedIds.includes(opp.id)
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {savedIds.includes(opp.id) ? "★ Saved" : "☆ Save"}
              </button>
              {opp.apply_url && (
                <a
                  href={opp.apply_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center px-3 py-2.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                >
                  Apply / Details →
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

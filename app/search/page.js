"use client";
import { useState } from "react";
import Link from "next/link";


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

  async function handleSearch() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("q", query);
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

  const selectStyle = { padding: 6, marginRight: 8 };

  return (
    <div style={{ maxWidth: 760, margin: "40px auto", padding: 16 }}>
      <h1>Search Opportunities</h1>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        placeholder="e.g. europe mein fully funded masters"
        style={{ width: "70%", padding: 8 }}
      />
      <button onClick={handleSearch} style={{ padding: 8, marginLeft: 8 }}>
        Search
      </button>

      <div
        style={{
          marginTop: 12,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 6,
        }}
      >
        <select value={level} onChange={(e) => setLevel(e.target.value)} style={selectStyle}>
          <option value="">All levels</option>
          <option value="BS">Bachelors (BS)</option>
          <option value="MS">Masters (MS)</option>
          <option value="PhD">PhD</option>
        </select>

        <select value={category} onChange={(e) => setCategory(e.target.value)} style={selectStyle}>
          <option value="">All types</option>
          <option value="scholarship">Scholarship</option>
          <option value="internship">Internship</option>
          <option value="exchange">Exchange</option>
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)} style={selectStyle}>
          <option value="relevance">Sort: Relevance</option>
          <option value="deadline">Sort: Deadline (soonest)</option>
        </select>

        <label style={{ marginRight: 8 }}>
          <input
            type="checkbox"
            checked={fundedOnly}
            onChange={(e) => setFundedOnly(e.target.checked)}
          />{" "}
          Fully funded only
        </label>

        <label style={{ marginRight: 8 }}>
          <input
            type="checkbox"
            checked={includeClosed}
            onChange={(e) => setIncludeClosed(e.target.checked)}
          />{" "}
          Include closed
        </label>

        <button onClick={resetFilters} style={{ padding: 6 }}>
          Reset
        </button>
      </div>

      {loading && <p>Searching...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {chips.length > 0 && (
        <div style={{ marginTop: 12 }}>
          {chips.map((c) => (
            <span
              key={c}
              style={{
                border: "1px solid #888",
                borderRadius: 12,
                padding: "2px 10px",
                marginRight: 6,
                fontSize: 13,
              }}
            >
              {c}
            </span>
          ))}
        </div>
      )}

      {summary && (
        <div
          style={{
            background: "#1e2a3a",
            color: "#e8f0ff",
            padding: 12,
            borderRadius: 8,
            marginTop: 14,
          }}
        >
          <b>AI summary:</b> {summary}
        </div>
      )}

      {!loading && searched && !error && shown.length === 0 && (
        <p>No results found.</p>
      )}

      {shown.length > 0 && (
        <p style={{ opacity: 0.7, marginTop: 14 }}>{shown.length} results</p>
      )}

      {shown.map((opp) => (
        <div
          key={opp.id}
          style={{
            border: "1px solid #ccc",
            borderRadius: 8,
            padding: 14,
            marginTop: 14,
            opacity: opp.is_active === false ? 0.6 : 1,
          }}
        >
          <h3 style={{ margin: 0 }}>
            {opp.title}{" "}
            {opp.is_active === false && (
              <span style={{ fontSize: 12, color: "#c66" }}>(Closed)</span>
            )}
          </h3>
          <p style={{ margin: "4px 0", opacity: 0.7 }}>
            {opp.organization} · {opp.country}
          </p>
          <p style={{ margin: "4px 0" }}>
            <b>Type:</b> {opp.category} &nbsp; <b>Levels:</b>{" "}
            {(opp.levels || []).join(", ") || "-"}
          </p>
          <p style={{ margin: "4px 0" }}>
            <b>Funding:</b> {opp.funding || "Not specified"} &nbsp;{" "}
            <b>Deadline:</b> {opp.deadline || "Not announced"}
          </p>
          <p>{opp.description}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
            <Link
              href={`/opportunities/${opp.id}/eligibility`}
              style={{ border: "1px solid #4a90e2", borderRadius: 6, padding: "6px 12px" }}
            >
              Check eligibility
            </Link>
            <Link
              href={`/opportunities/${opp.id}/gap`}
              style={{ border: "1px solid #4a90e2", borderRadius: 6, padding: "6px 12px" }}
            >
              Gap analysis
            </Link>
            {opp.apply_url && (
              <a
                href={opp.apply_url}
                target="_blank"
                rel="noreferrer"
                style={{ padding: "6px 12px" }}
              >
                Apply / Details →
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
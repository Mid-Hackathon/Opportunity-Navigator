"use client";
import { useState } from "react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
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
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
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

  const chips = filters
    ? [
        filters.level && `Level: ${filters.level}`,
        filters.category && `Type: ${filters.category}`,
        filters.wantsFunded && "Fully funded",
        ...(filters.keywords || []).map((k) => `#${k}`),
      ].filter(Boolean)
    : [];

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

      {!loading && searched && !error && results.length === 0 && (
        <p>No results found.</p>
      )}

      {results.map((opp) => (
        <div
          key={opp.id}
          style={{
            border: "1px solid #ccc",
            borderRadius: 8,
            padding: 14,
            marginTop: 14,
          }}
        >
          <h3 style={{ margin: 0 }}>{opp.title}</h3>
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
          {opp.apply_url && (
            <a href={opp.apply_url} target="_blank" rel="noreferrer">
              Apply / Details →
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
"use client";
import { useState } from "react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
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
    } catch (e) {
      setError(e.message);
      setResults([]);
    }
    setSearched(true);
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 760, margin: "40px auto", padding: 16 }}>
      <h1>Search Opportunities</h1>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        placeholder="e.g. fully funded masters in Europe"
        style={{ width: "70%", padding: 8 }}
      />
      <button onClick={handleSearch} style={{ padding: 8, marginLeft: 8 }}>
        Search
      </button>

      {loading && <p>Searching...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && searched && !error && results.length === 0 && (
        <p>No results found.</p>
      )}

      {results.map((opp) => (
        <div
          key={opp.id}
          style={{ border: "1px solid #ccc", borderRadius: 8, padding: 14, marginTop: 14 }}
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
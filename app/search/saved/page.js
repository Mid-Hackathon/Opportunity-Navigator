"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function SavedPage() {
  const [items, setItems] = useState([]);
  const [loggedIn, setLoggedIn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/search/saved?full=true")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) throw new Error(d.error);
        setLoggedIn(Boolean(d.loggedIn));
        setItems(d.results || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function removeItem(id) {
    const res = await fetch("/api/search/saved", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opportunityId: id }),
    });
    if (res.ok) setItems(items.filter((o) => o.id !== id));
  }

  return (
    <div style={{ maxWidth: 760, margin: "40px auto", padding: 16 }}>
      <h1>My Saved Opportunities</h1>
      <p>
        <Link href="/search">← Back to search</Link>
      </p>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && !loggedIn && (
        <p>Please log in to see your saved opportunities.</p>
      )}
      {!loading && loggedIn && !error && items.length === 0 && (
        <p>You have not saved anything yet.</p>
      )}

      {items.map((opp) => (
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
            <b>Funding:</b> {opp.funding || "Not specified"} &nbsp;{" "}
            <b>Deadline:</b> {opp.deadline || "Not announced"}
          </p>
          <div
            style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}
          >
            <Link
              href={`/opportunities/${opp.id}/eligibility`}
              style={{
                border: "1px solid #4a90e2",
                borderRadius: 6,
                padding: "6px 12px",
              }}
            >
              Check eligibility
            </Link>
            <Link
              href={`/opportunities/${opp.id}/gap`}
              style={{
                border: "1px solid #4a90e2",
                borderRadius: 6,
                padding: "6px 12px",
              }}
            >
              Gap analysis
            </Link>
            <button
              onClick={() => removeItem(opp.id)}
              style={{
                border: "1px solid #888",
                borderRadius: 6,
                padding: "6px 12px",
                background: "transparent",
                cursor: "pointer",
              }}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
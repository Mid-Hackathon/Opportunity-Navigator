"use client";

import { useState } from "react";

const DOC_TYPES = [
  { value: "cv", label: "CV / Resume" },
  { value: "transcript", label: "Transcript" },
  { value: "other", label: "Portfolio / other" },
];

export default function CvUpload({ onExtracted }) {
  const [docType, setDocType] = useState("cv");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleUpload() {
    setError("");
    setMessage("");
    if (!file) {
      setError("Please choose a file first.");
      return;
    }

    setLoading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("docType", docType);

      const response = await fetch("/profile/upload", { method: "POST", body });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Upload failed. Please try again.");
        return;
      }

      if (result.extracted) {
        onExtracted(result.extracted);
        setMessage("Done! We filled your form below. Please review it, then save.");
      } else {
        setMessage(result.warning || "File uploaded.");
      }
      setFile(null);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
      <p className="text-sm font-semibold text-slate-900">
        Skip typing: upload your CV and we will fill this in
      </p>
      <p className="mt-1 text-xs text-slate-600">
        PDF, DOCX or TXT, up to 5 MB. You can edit everything afterwards.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          aria-label="Document type"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          {DOC_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>

        <input
          type="file"
          accept=".pdf,.docx,.txt"
          aria-label="Choose file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="min-w-0 flex-1 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-emerald-800"
        />

        <button
          type="button"
          onClick={handleUpload}
          disabled={loading}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Reading..." : "Upload & auto-fill"}
        </button>
      </div>

      {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
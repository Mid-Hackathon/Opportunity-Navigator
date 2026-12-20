"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";
import CvUpload from "./cv-upload";

const EDUCATION_LEVELS = ["Intermediate", "BS", "MS", "PhD"];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";
const labelClass = "mb-1 block text-sm font-medium text-slate-700";

function TagInput({ id, label, hint, value, onChange }) {
  const [draft, setDraft] = useState("");

  function addTag(raw) {
    const tag = raw.trim();
    if (!tag) return;
    if (value.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    onChange([...value, tag]);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(draft);
      setDraft("");
    } else if (event.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="mb-2 flex flex-wrap gap-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="text-emerald-800 hover:text-emerald-950"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        id={id}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          addTag(draft);
          setDraft("");
        }}
        placeholder={hint}
        className={inputClass}
      />
    </div>
  );
}

export default function ProfileForm({ initialProfile }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: initialProfile?.full_name ?? "",
    education_level: initialProfile?.education_level ?? "",
    institution: initialProfile?.institution ?? "",
    major: initialProfile?.major ?? "",
    cgpa: initialProfile?.cgpa ?? "",
    graduation_year: initialProfile?.graduation_year ?? "",
    country: initialProfile?.country ?? "Pakistan",
    bio: initialProfile?.bio ?? "",
  });
  const [skills, setSkills] = useState(initialProfile?.skills ?? []);
  const [interests, setInterests] = useState(initialProfile?.interests ?? []);

  function setField(name) {
    return (event) => setForm({ ...form, [name]: event.target.value });
  }

    function applyExtracted(data) {
    setForm((current) => ({
      ...current,
      full_name: data.full_name || current.full_name,
      education_level: EDUCATION_LEVELS.includes(data.education_level)
        ? data.education_level
        : current.education_level,
      institution: data.institution || current.institution,
      major: data.major || current.major,
      cgpa: data.cgpa ?? current.cgpa,
      graduation_year: data.graduation_year ?? current.graduation_year,
      country: data.country || current.country,
      bio: data.bio || current.bio,
    }));

    const merge = (existing, incoming) => {
      const known = new Set(existing.map((item) => item.toLowerCase()));
      return [
        ...existing,
        ...(incoming ?? []).filter((item) => !known.has(item.toLowerCase())),
      ];
    };
    setSkills((current) => merge(current, data.skills));
    setInterests((current) => merge(current, data.interests));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const cgpa = form.cgpa === "" ? null : Number(form.cgpa);
    const year =
      form.graduation_year === "" ? null : Number(form.graduation_year);

    if (!form.full_name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!form.education_level) {
      setError("Please choose your education level.");
      return;
    }
    if (cgpa !== null && (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 4)) {
      setError("CGPA must be between 0 and 4.");
      return;
    }
    if (year !== null && (!Number.isInteger(year) || year < 1990 || year > 2040)) {
      setError("Please enter a valid graduation year.");
      return;
    }
    if (skills.length === 0) {
      setError("Please add at least one skill.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("Unable to verify your account. Please log in again.");
        return;
      }

      const { data: saved, error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: form.full_name.trim(),
          education_level: form.education_level,
          institution: form.institution.trim() || null,
          major: form.major.trim() || null,
          cgpa,
          graduation_year: year,
          skills,
          interests,
          country: form.country.trim() || null,
          bio: form.bio.trim() || null,
          profile_completed: true,
        })
        .eq("id", user.id)
        .select("id")
        .maybeSingle();

      if (updateError || !saved) {
        setError("Unable to save your profile. Please try again.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to save your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <CvUpload onExtracted={applyExtracted} />
      <div>
        <label htmlFor="full_name" className={labelClass}>
          Full name
        </label>
        <input
          id="full_name"
          type="text"
          value={form.full_name}
          onChange={setField("full_name")}
          className={inputClass}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="education_level" className={labelClass}>
            Education level
          </label>
          <select
            id="education_level"
            value={form.education_level}
            onChange={setField("education_level")}
            className={inputClass}
          >
            <option value="">Select...</option>
            {EDUCATION_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="country" className={labelClass}>
            Country
          </label>
          <input
            id="country"
            type="text"
            value={form.country}
            onChange={setField("country")}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="institution" className={labelClass}>
            Institution
          </label>
          <input
            id="institution"
            type="text"
            value={form.institution}
            onChange={setField("institution")}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="major" className={labelClass}>
            Major / field of study
          </label>
          <input
            id="major"
            type="text"
            value={form.major}
            onChange={setField("major")}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cgpa" className={labelClass}>
            CGPA (0 to 4)
          </label>
          <input
            id="cgpa"
            type="number"
            step="0.01"
            min="0"
            max="4"
            value={form.cgpa}
            onChange={setField("cgpa")}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="graduation_year" className={labelClass}>
            Graduation year
          </label>
          <input
            id="graduation_year"
            type="number"
            min="1990"
            max="2040"
            value={form.graduation_year}
            onChange={setField("graduation_year")}
            className={inputClass}
          />
        </div>
      </div>

      <TagInput
        id="skills"
        label="Skills"
        hint="Type a skill, press Enter (e.g. Python)"
        value={skills}
        onChange={setSkills}
      />

      <TagInput
        id="interests"
        label="Interests"
        hint="Type an interest, press Enter (e.g. Machine Learning)"
        value={interests}
        onChange={setInterests}
      />

      <div>
        <label htmlFor="bio" className={labelClass}>
          Short bio
        </label>
        <textarea
          id="bio"
          rows={4}
          value={form.bio}
          onChange={setField("bio")}
          className={inputClass}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
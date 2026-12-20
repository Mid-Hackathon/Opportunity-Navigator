import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const COLUMNS =
  "id,title,organization,category,description,eligibility_text,levels,fields,country,funding,deadline,apply_url,source_url,source_name,is_active";

const GEMINI_MODEL = process.env.AI_MODEL || "gemini-3.8-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

/* ---------- Gemini helper ---------- */
async function callGemini({ system, prompt, json = false }) {
  const key = process.env.AI_API_KEY;
  if (!key) throw new Error("AI_API_KEY missing");

  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        ...(json ? { responseMimeType: "application/json" } : {}),
      },
    }),
  });

  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

/* ---------- 1) Query -> filters (AI) ---------- */
const FILTER_SYSTEM = `You convert a student's search query about scholarships, internships and exchange programs into JSON filters.
The query may be in English, Urdu or Roman Urdu. Return ONLY JSON with exactly these keys:
{
  "level": "BS" | "MS" | "PhD" | null,
  "category": "scholarship" | "internship" | "exchange" | null,
  "countries": string[],
  "wantsFunded": boolean,
  "keywords": string[]
}
Rules:
- level: BS = bachelors/undergraduate, MS = masters, PhD = doctorate. null if not stated.
- countries: lowercase English country names. If a region is mentioned (e.g. Europe), list its countries AND the region word itself, e.g. ["europe","germany","hungary","sweden","united kingdom","france","netherlands","italy","spain"]. Empty array if no place is mentioned.
- wantsFunded: true if the user wants fully funded / free / stipend.
- keywords: short lowercase English words for the subject (e.g. "computer science", "engineering"). Do not repeat level, category or countries. Skip filler words.`;

async function parseWithAI(q) {
  const raw = await callGemini({ system: FILTER_SYSTEM, prompt: q, json: true });
  const f = JSON.parse(raw);
  return {
    level: ["BS", "MS", "PhD"].includes(f.level) ? f.level : null,
    category: ["scholarship", "internship", "exchange"].includes(f.category)
      ? f.category
      : null,
    countries: Array.isArray(f.countries)
      ? f.countries.map((c) => String(c).toLowerCase())
      : [],
    wantsFunded: Boolean(f.wantsFunded),
    keywords: Array.isArray(f.keywords)
      ? f.keywords.map((k) => String(k).toLowerCase())
      : [],
  };
}

/* ---------- fallback parser (no AI) ---------- */
const LEVEL_WORDS = {
  MS: ["master", "masters", "ms", "msc", "postgraduate"],
  PhD: ["phd", "doctorate", "doctoral"],
  BS: ["bachelor", "bachelors", "undergraduate", "bs", "bsc"],
};
const REGIONS = {
  europe: ["europe", "germany", "hungary", "sweden", "united kingdom", "france", "netherlands", "italy", "spain"],
};
const CATEGORY_WORDS = {
  scholarship: ["scholarship", "scholarships"],
  internship: ["internship", "internships"],
  exchange: ["exchange", "exchanges"],
};
const STOPWORDS = new Set([
  "for", "in", "the", "and", "of", "to", "a", "an", "with", "students",
  "student", "opportunities", "opportunity", "study", "studies", "program",
  "programme", "apply", "me", "show", "find", "ke", "liye", "mein", "ka",
  "ki", "aur", "pakistani", "pakistan",
]);

function parseFallback(q) {
  const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  let level = null, category = null, countries = [], wantsFunded = false;
  const keywords = [];
  for (const w of words) {
    const lv = Object.keys(LEVEL_WORDS).find((k) => LEVEL_WORDS[k].includes(w));
    if (lv) { level = lv; continue; }
    const cat = Object.keys(CATEGORY_WORDS).find((k) => CATEGORY_WORDS[k].includes(w));
    if (cat) { category = cat; continue; }
    if (REGIONS[w]) { countries = REGIONS[w]; continue; }
    if (w === "funded" || w === "fully") { wantsFunded = true; continue; }
    if (STOPWORDS.has(w)) continue;
    keywords.push(w);
  }
  return { level, category, countries, wantsFunded, keywords };
}

/* ---------- 3) Summary (AI) ---------- */
const SUMMARY_SYSTEM = `You help students find opportunities. Write 2-3 short sentences explaining why the listed results match the student's query.
Reply in the same language and script as the student's query (English, Urdu or Roman Urdu).
Use ONLY the facts in the provided results. Never invent deadlines, amounts or eligibility. If a deadline is missing, say it is not announced.
- Do not describe the whole group as funded. Mention funding per opportunity exactly as given, and say "see source" if the funding field says so.`;

async function summarize(q, results) {
  const top = results.slice(0, 5).map((o) => ({
    title: o.title,
    organization: o.organization,
    country: o.country,
    levels: o.levels,
    funding: o.funding,
    deadline: o.deadline,
  }));
  return callGemini({
    system: SUMMARY_SYSTEM,
    prompt: `Query: ${q}\nResults: ${JSON.stringify(top)}`,
  });
}

/* ---------- route ---------- */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const includeClosed = searchParams.get("includeClosed") === "true";

  let filters;
  let usedAI = true;
  try {
    filters = q ? await parseWithAI(q) : parseFallback("");
  } catch (e) {
    usedAI = false;
    filters = parseFallback(q);
  }

  const level = searchParams.get("level") || filters.level;
  const category = searchParams.get("category") || filters.category;
  const fundedOnly = searchParams.get("funded") === "true";

  const supabase = await createClient();
  let query = supabase.from("opportunities").select(COLUMNS);
  if (!includeClosed) query = query.eq("is_active", true);
  if (category) query = query.eq("category", category);
  if (level) query = query.contains("levels", [level]);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results = (data || [])
    .filter((opp) => !fundedOnly || /fully funded/i.test(opp.funding || ""))
    .filter((opp) => {
      if (!filters.countries.length) return true;
      const country = (opp.country || "").toLowerCase();
      return filters.countries.some((c) => country.includes(c));
    })
    .map((opp) => {
      const title = (opp.title || "").toLowerCase();
      const other = [
        opp.organization, opp.description, opp.eligibility_text,
        opp.country, opp.funding,
      ].join(" ").toLowerCase();

      let score = 0;
      for (const w of filters.keywords) {
        if (title.includes(w)) score += 3;
        else if (other.includes(w)) score += 1;
      }
      if (filters.wantsFunded && /fully funded/i.test(opp.funding || "")) score += 2;
      return { score, opp };
    })
    .filter((r) => filters.keywords.length === 0 || r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.opp);

  let summary = null;
  if (usedAI && q && results.length > 0) {
    try {
      summary = await summarize(q, results);
    } catch (e) {
      summary = null;
    }
  }

  return NextResponse.json({
    usedAI,
    filters: { ...filters, level, category },
    summary,
    results,
  });
}
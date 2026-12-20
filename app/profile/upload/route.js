import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import { createClient } from "../../../lib/supabase/server";
import { createAdminClient } from "../../../lib/supabase/admin";

const BUCKET = "documents";
const MAX_BYTES = 5 * 1024 * 1024;
const EDUCATION_LEVELS = ["Intermediate", "BS", "MS", "PhD"];
const DOC_TYPES = ["cv", "transcript", "other"];

const MIME_BY_EXT = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};

async function readText(buffer, ext) {
  if (ext === "pdf") {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    return text;
  }
  if (ext === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  return buffer.toString("utf-8");
}

async function extractProfile(text) {
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (!apiKey || !model) throw new Error("AI is not configured.");

  const prompt = `Extract student profile data from this document text.
Return ONLY JSON with exactly these keys:
{"full_name": string|null, "education_level": "Intermediate"|"BS"|"MS"|"PhD"|null (highest degree currently studying or completed), "institution": string|null, "major": string|null, "cgpa": number|null (convert to a 0-4 scale only if the scale is stated, otherwise null), "graduation_year": number|null, "skills": string[] (max 20), "interests": string[] (max 10), "country": string|null, "bio": string|null (max 300 characters, 2 sentences)}
Use null for anything not present. Do not invent information.

DOCUMENT:
${text.slice(0, 15000)}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
      }),
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI request failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  const data = await response.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return JSON.parse(raw.replace(/```json|```/g, "").trim());
}

function cleanList(value, max) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value
    .map((item) => String(item).trim())
    .filter((item) => item && item.length <= 60)
    .filter((item) => {
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, max);
}

function cleanProfile(raw) {
  const cgpa = Number(raw?.cgpa);
  const year = Number(raw?.graduation_year);
  return {
    full_name: typeof raw?.full_name === "string" ? raw.full_name.trim() : "",
    education_level: EDUCATION_LEVELS.includes(raw?.education_level) ? raw.education_level : "",
    institution: typeof raw?.institution === "string" ? raw.institution.trim() : "",
    major: typeof raw?.major === "string" ? raw.major.trim() : "",
    cgpa: Number.isFinite(cgpa) && cgpa > 0 && cgpa <= 4 ? Math.round(cgpa * 100) / 100 : null,
    graduation_year: Number.isInteger(year) && year >= 1990 && year <= 2040 ? year : null,
    skills: cleanList(raw?.skills, 20),
    interests: cleanList(raw?.interests, 10),
    country: typeof raw?.country === "string" ? raw.country.trim() : "",
    bio: typeof raw?.bio === "string" ? raw.bio.trim().slice(0, 500) : "",
  };
}

export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const docType = DOC_TYPES.includes(formData.get("docType")) ? formData.get("docType") : "cv";

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Please choose a file." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File is too large (max 5 MB)." }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "doc") {
    return NextResponse.json(
      { error: "Old .doc files are not supported. Save it as .docx or PDF." },
      { status: 400 },
    );
  }
  if (!MIME_BY_EXT[ext]) {
    return NextResponse.json({ error: "Only PDF, DOCX and TXT files are allowed." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${user.id}/${Date.now()}-${safeName}`;

  const admin = createAdminClient();
  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(filePath, buffer, { contentType: MIME_BY_EXT[ext] });

  if (uploadError) {
    return NextResponse.json({ error: "Could not upload the file. Please try again." }, { status: 500 });
  }

  let extracted = null;
  let warning = null;
  try {
    const text = await readText(buffer, ext);
    if (!text || text.trim().length < 30) {
      warning = "We could not read text from this file (it may be a scanned image).";
    } else {
            let raw;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          raw = await extractProfile(text);
          break;
        } catch (err) {
          if (attempt === 2) throw err;
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
      extracted = cleanProfile(raw);
    }
  } catch (err) {
    console.error("AUTOFILL ERROR:", err);
  }

  const { error: dbError } = await supabase.from("documents").insert({
    user_id: user.id,
    doc_type: docType,
    file_name: file.name,
    file_path: filePath,
    mime_type: MIME_BY_EXT[ext],
    parsed_data: extracted,
  });

  if (dbError) {
    return NextResponse.json({ error: "File uploaded but could not be recorded." }, { status: 500 });
  }

  return NextResponse.json({ extracted, warning });
}
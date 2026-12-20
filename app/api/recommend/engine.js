const LEVEL_ORDER = ["Intermediate", "BS", "MS", "PhD"];

const FIELD_ALIASES = {
  cs: ["computer", "software", "programming", "information technology", "data science", "artificial intelligence", "machine learning"],
  se: ["software"],
  ai: ["artificial intelligence", "machine learning", "deep learning", "data science"],
  engineering: ["engineering"],
  business: ["business", "management", "marketing", "finance", "accounting", "commerce"],
  finance: ["finance", "accounting", "economics"],
  pharmacy: ["pharm"],
};

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function contains(text, term) {
  if (!term) return false;
  if (term.length <= 3) {
    return new RegExp(`\\b${escapeRegExp(term)}\\b`, "i").test(text);
  }
  return text.includes(term);
}

// TODO(P2): replace these rule-based reasons with AI-written ones (needs AI_API_KEY from P5)
function scoreOpportunity(profile, opp, minCgpa, today) {
  if (opp.deadline && opp.deadline < today) return null; // expired

  let score = 0;
  const reasons = [];

  const level = profile.education_level;
  const levelIndex = LEVEL_ORDER.indexOf(level);
  const nextLevel = levelIndex >= 0 ? LEVEL_ORDER[levelIndex + 1] : null;
  const oppLevels = (opp.levels ?? []).map((l) => l.toUpperCase());

  if (oppLevels.length === 0) {
    score += 15;
  } else if (level && oppLevels.includes(level.toUpperCase())) {
    score += 30;
    reasons.push(`Open to ${level} students`);
  } else if (nextLevel && oppLevels.includes(nextLevel.toUpperCase())) {
    score += 20;
    reasons.push(`Suits your next degree (${nextLevel})`);
  }

  const skills = (profile.skills ?? []).map((s) => s.toLowerCase());
  const interests = (profile.interests ?? []).map((s) => s.toLowerCase());
  const profileText = [profile.major ?? "", ...skills, ...interests]
    .join(" ")
    .toLowerCase();

  const oppFields = (opp.fields ?? []).map((f) => f.toLowerCase());
  if (oppFields.length === 0 || oppFields.includes("all")) {
    score += 15;
    reasons.push("Open to all fields");
  } else if (
    oppFields.some((field) =>
      (FIELD_ALIASES[field] ?? [field]).some((term) => contains(profileText, term)),
    )
  ) {
    score += 25;
    reasons.push("Matches your field of study");
  }

  const haystack = [opp.title, opp.description, opp.eligibility_text]
    .join(" ")
    .toLowerCase();
  const tokens = [...new Set([...skills, ...interests])].filter(
    (t) => t.length >= 2,
  );
  const hits = tokens.filter((t) => contains(haystack, t));
  if (hits.length > 0) {
    score += Math.min(hits.length * 5, 25);
    reasons.push(`Matches your skills/interests: ${hits.slice(0, 3).join(", ")}`);
  }

  if (opp.deadline) {
    score += 10;
    reasons.push(`Deadline ${opp.deadline}`);
  } else {
    score += 10;
    reasons.push("No fixed deadline");
  }

  const cgpa = profile.cgpa === null ? null : Number(profile.cgpa);
  if (minCgpa === undefined || cgpa === null) {
    score += 5;
  } else if (cgpa >= minCgpa) {
    score += 10;
    reasons.push(`CGPA meets the minimum (${minCgpa})`);
  } else {
    reasons.push(`Needs CGPA ${minCgpa} (you have ${cgpa})`);
  }

  return { score, reasons };
}

export async function generateRecommendations(supabase, userId, limit = 10) {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("education_level, major, cgpa, skills, interests, country")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile) throw new Error("Profile not found.");

  const { data: opportunities, error: oppError } = await supabase
    .from("opportunities")
    .select(
      "id, title, organization, category, description, eligibility_text, levels, fields, country, funding, deadline, apply_url, source_name",
    )
    .eq("is_active", true);

  if (oppError) throw new Error("Could not load opportunities.");

  const { data: cgpaRows } = await supabase
    .from("opportunity_requirements")
    .select("opportunity_id, req_value")
    .eq("req_type", "min_cgpa");

  const minCgpaById = new Map();
  (cgpaRows ?? []).forEach((row) => {
    const value = Number(row.req_value);
    if (!Number.isNaN(value)) minCgpaById.set(row.opportunity_id, value);
  });

  const today = new Date().toISOString().slice(0, 10);

  const ranked = (opportunities ?? [])
    .map((opp) => {
      const result = scoreOpportunity(profile, opp, minCgpaById.get(opp.id), today);
      return result ? { ...opp, score: Math.min(result.score, 100), reasons: result.reasons } : null;
    })
    .filter((item) => item && item.score >= 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  await supabase.from("recommendations").delete().eq("user_id", userId);

  if (ranked.length > 0) {
    await supabase.from("recommendations").insert(
      ranked.map((item) => ({
        user_id: userId,
        opportunity_id: item.id,
        rank: item.rank,
        score: item.score,
        reason: item.reasons.join(" · "),
      })),
    );
  }

  return ranked;
}
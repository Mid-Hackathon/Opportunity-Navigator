import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const COLUMNS =
  "id,title,organization,category,description,eligibility_text,levels,fields,country,funding,deadline,apply_url,source_url,source_name,is_active";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").toLowerCase().trim();
  const category = searchParams.get("category");
  const level = searchParams.get("level");
  const includeClosed = searchParams.get("includeClosed") === "true";

  const supabase = await createClient();
  let query = supabase.from("opportunities").select(COLUMNS);

  if (!includeClosed) query = query.eq("is_active", true);
  if (category) query = query.eq("category", category);
  if (level) query = query.contains("levels", [level]);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const words = q.split(/\s+/).filter(Boolean);

  const results = (data || [])
    .map((opp) => {
      const title = (opp.title || "").toLowerCase();
      const other = [
        opp.organization,
        opp.description,
        opp.eligibility_text,
        opp.country,
        opp.funding,
        (opp.levels || []).join(" "),
      ]
        .join(" ")
        .toLowerCase();

      let score = 0;
      for (const w of words) {
        if (title.includes(w)) score += 3;
        else if (other.includes(w)) score += 1;
      }
      return { score, opp };
    })
    .filter((r) => words.length === 0 || r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.opp);

  return NextResponse.json({ results });
}
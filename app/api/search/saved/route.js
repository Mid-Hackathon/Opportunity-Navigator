import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
const COLUMNS =
  "id,title,organization,category,description,eligibility_text,levels,fields,country,funding,deadline,apply_url,source_url,source_name,is_active";
async function currentUser(supabase) {
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const full = searchParams.get("full") === "true";

  const supabase = await createClient();
  const user = await currentUser(supabase);
  if (!user) return NextResponse.json({ loggedIn: false, ids: [], results: [] });

  const { data, error } = await supabase
    .from("saved_opportunities")
    .select("opportunity_id")
    .eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const ids = (data || []).map((r) => r.opportunity_id);
  if (!full || ids.length === 0) {
    return NextResponse.json({ loggedIn: true, ids, results: [] });
  }

  const { data: opps, error: err2 } = await supabase
    .from("opportunities")
    .select(COLUMNS)
    .in("id", ids);
  if (err2) return NextResponse.json({ error: err2.message }, { status: 500 });

  return NextResponse.json({ loggedIn: true, ids, results: opps || [] });
}

export async function POST(request) {
  const { opportunityId } = await request.json();
  const supabase = await createClient();
  const user = await currentUser(supabase);
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const { error } = await supabase
    .from("saved_opportunities")
    .insert({ user_id: user.id, opportunity_id: opportunityId });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request) {
  const { opportunityId } = await request.json();
  const supabase = await createClient();
  const user = await currentUser(supabase);
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const { error } = await supabase
    .from("saved_opportunities")
    .delete()
    .eq("user_id", user.id)
    .eq("opportunity_id", opportunityId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
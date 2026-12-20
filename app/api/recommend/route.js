import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import { generateRecommendations } from "./engine";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const recommendations = await generateRecommendations(supabase, user.id);
    return NextResponse.json({ recommendations });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Could not generate recommendations." },
      { status: 500 },
    );
  }
}
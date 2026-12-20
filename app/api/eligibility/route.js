import { checkEligibility } from "../../../lib/eligibility";
import { createClient } from "../../../lib/supabase/server";

export async function POST(request) {
  let opportunityId;

  try {
    ({ opportunityId } = await request.json());
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof opportunityId !== "string" || !opportunityId.trim()) {
    return Response.json(
      { error: "A valid opportunityId is required." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json({ error: "Please log in to check eligibility." }, { status: 401 });
  }

  const [
    { data: profile, error: profileError },
    { data: opportunity, error: opportunityError },
    { data: requirements, error: requirementsError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("education_level,major,cgpa,skills,country")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("opportunities")
      .select("id")
      .eq("id", opportunityId)
      .maybeSingle(),
    supabase
      .from("opportunity_requirements")
      .select("req_type,req_value,description,is_mandatory")
      .eq("opportunity_id", opportunityId),
  ]);

  if (profileError || opportunityError || requirementsError) {
    return Response.json(
      { error: "Unable to load your profile or opportunity requirements." },
      { status: 500 },
    );
  }

  if (!opportunity) {
    return Response.json({ error: "Opportunity not found." }, { status: 404 });
  }

  const result = checkEligibility(profile || {}, requirements || []);
  const { data: savedResult, error: saveError } = await supabase
    .from("eligibility_results")
    .upsert(
      {
        user_id: user.id,
        opportunity_id: opportunityId,
        status: result.status,
        match_score: result.match_score,
        reasons: result.reasons,
        checked_at: new Date().toISOString(),
      },
      { onConflict: "user_id,opportunity_id" },
    )
    .select("status,match_score,reasons,is_public,share_token,checked_at")
    .single();

  if (saveError) {
    return Response.json(
      { error: "Unable to save your eligibility result. Please try again." },
      { status: 500 },
    );
  }

  return Response.json({ ...savedResult, note: result.note });
}

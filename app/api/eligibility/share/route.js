import { createClient } from "../../../../lib/supabase/server";

export async function POST(request) {
  let opportunityId;
  let isPublic;

  try {
    ({ opportunityId, isPublic } = await request.json());
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    typeof opportunityId !== "string" ||
    !opportunityId.trim() ||
    typeof isPublic !== "boolean"
  ) {
    return Response.json(
      { error: "A valid opportunityId and isPublic value are required." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json({ error: "Please log in to manage sharing." }, { status: 401 });
  }

  const { data: result, error } = await supabase
    .from("eligibility_results")
    .update({ is_public: isPublic })
    .eq("user_id", user.id)
    .eq("opportunity_id", opportunityId)
    .select("is_public,share_token")
    .maybeSingle();

  if (error) {
    return Response.json(
      { error: "Unable to update sharing settings. Please try again." },
      { status: 500 },
    );
  }

  if (!result) {
    return Response.json(
      { error: "Check your eligibility before sharing a result." },
      { status: 404 },
    );
  }

  return Response.json(result);
}

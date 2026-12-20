import { analyzeGaps, createImprovementStep } from "../../../lib/gap";
import { createClient } from "../../../lib/supabase/server";

export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json({ message: "You must be logged in to analyze gaps." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    !body ||
    typeof body.opportunityId !== "string" ||
    !body.opportunityId.trim()
  ) {
    return Response.json({ message: "A valid opportunityId is required." }, { status: 400 });
  }

  const [profileResult, opportunityResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("education_level, major, cgpa, skills, country")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("opportunities")
      .select("id, title")
      .eq("id", body.opportunityId)
      .maybeSingle(),
  ]);

  if (profileResult.error) {
    return Response.json({ message: "Unable to load your profile." }, { status: 500 });
  }
  if (!profileResult.data) {
    return Response.json(
      { message: "Your student profile was not found. Please complete your profile." },
      { status: 404 },
    );
  }
  if (opportunityResult.error) {
    return Response.json({ message: "Unable to load this opportunity." }, { status: 500 });
  }
  if (!opportunityResult.data) {
    return Response.json({ message: "Opportunity not found." }, { status: 404 });
  }

  const { data: requirements, error: requirementsError } = await supabase
    .from("opportunity_requirements")
    .select("req_type, req_value, description, is_mandatory")
    .eq("opportunity_id", body.opportunityId);

  if (requirementsError) {
    return Response.json({ message: "Unable to load opportunity requirements." }, { status: 500 });
  }

  const { missing, manual } = analyzeGaps(profileResult.data, requirements);
  const { data: analysis, error: analysisError } = await supabase
    .from("gap_analyses")
    .upsert(
      {
        user_id: user.id,
        opportunity_id: body.opportunityId,
        missing,
      },
      { onConflict: "user_id,opportunity_id" },
    )
    .select("id, missing")
    .single();

  if (analysisError) {
    return Response.json({ message: "Unable to save your gap analysis." }, { status: 500 });
  }

  const { data: existingSteps, error: existingStepsError } = await supabase
    .from("improvement_steps")
    .select("id, title, step_type, resource_url, status")
    .eq("gap_analysis_id", analysis.id)
    .eq("user_id", user.id);

  if (existingStepsError) {
    return Response.json({ message: "Unable to load your improvement steps." }, { status: 500 });
  }

  const existingTitles = new Set(existingSteps.map((step) => step.title));
  const stepSuggestions = [...missing, ...manual].map(createImprovementStep);
  const newSteps = [];
  for (const step of stepSuggestions) {
    if (!existingTitles.has(step.title)) {
      existingTitles.add(step.title);
      newSteps.push({
        ...step,
        gap_analysis_id: analysis.id,
        user_id: user.id,
      });
    }
  }

  if (newSteps.length > 0) {
    const { error: insertError } = await supabase
      .from("improvement_steps")
      .insert(newSteps);
    if (insertError) {
      return Response.json({ message: "Unable to create improvement steps." }, { status: 500 });
    }
  }

  const { data: steps, error: stepsError } = await supabase
    .from("improvement_steps")
    .select("id, title, step_type, resource_url, status")
    .eq("gap_analysis_id", analysis.id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (stepsError) {
    return Response.json({ message: "Unable to load your improvement steps." }, { status: 500 });
  }

  return Response.json({
    opportunity: opportunityResult.data,
    analysis,
    missing,
    manual,
    steps,
    profileNeedsCompletion:
      profileResult.data.cgpa === null ||
      profileResult.data.cgpa === undefined ||
      !profileResult.data.education_level,
  });
}

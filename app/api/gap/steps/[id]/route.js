import { createClient } from "../../../../../lib/supabase/server";

const VALID_STATUSES = new Set(["todo", "in_progress", "done"]);

export async function PATCH(request, { params }) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json({ message: "You must be logged in to update a step." }, { status: 401 });
  }

  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || !VALID_STATUSES.has(body.status)) {
    return Response.json(
      { message: "Status must be todo, in_progress, or done." },
      { status: 400 },
    );
  }

  const { data: step, error } = await supabase
    .from("improvement_steps")
    .update({ status: body.status })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, title, step_type, resource_url, status")
    .maybeSingle();

  if (error) {
    return Response.json({ message: "Unable to update this improvement step." }, { status: 500 });
  }
  if (!step) {
    return Response.json({ message: "Improvement step not found." }, { status: 404 });
  }

  return Response.json({ step });
}

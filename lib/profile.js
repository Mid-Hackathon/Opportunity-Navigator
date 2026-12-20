export async function getProfileDestination(supabase, userId) {
  if (!userId) {
    return "/dashboard";
  }

  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("profile_completed")
      .eq("id", userId)
      .maybeSingle();

    if (!error && profile?.profile_completed === false) {
      return "/profile";
    }
  } catch {
    return "/dashboard";
  }

  return "/dashboard";
}

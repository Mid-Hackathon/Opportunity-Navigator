export function getAuthErrorMessage(error) {
  const message = error?.message ?? "";
  const normalizedMessage = message.toLowerCase();

  if (
    error?.code === "user_already_exists" ||
    normalizedMessage.includes("already registered") ||
    normalizedMessage.includes("already exists") ||
    normalizedMessage.includes("email_exists")
  ) {
    return "This email is already registered. Please log in instead.";
  }

  if (
    normalizedMessage.includes("invalid login credentials") ||
    normalizedMessage.includes("invalid email or password")
  ) {
    return "Invalid email or password";
  }

  if (
    error?.name === "AuthRetryableFetchError" ||
    /network|fetch failed|failed to fetch|load failed/i.test(message)
  ) {
    return "Network error. Please check your connection and try again.";
  }

  return message || "Something went wrong. Please try again.";
}

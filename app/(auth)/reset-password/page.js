import AuthCard from "../auth-card";
import AuthForm from "../auth-form";

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Choose a new password"
      description="Use a password with at least 8 characters."
    >
      <AuthForm mode="reset-password" />
    </AuthCard>
  );
}

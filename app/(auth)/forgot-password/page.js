import AuthCard from "../auth-card";
import AuthForm from "../auth-form";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Reset your password"
      description="Enter your account email and we’ll send you a reset link."
    >
      <AuthForm mode="forgot-password" />
    </AuthCard>
  );
}

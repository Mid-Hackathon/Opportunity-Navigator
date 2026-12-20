import AuthCard from "../auth-card";
import AuthForm from "../auth-form";

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your account"
      description="Sign up to discover opportunities tailored to you."
    >
      <AuthForm mode="signup" />
    </AuthCard>
  );
}

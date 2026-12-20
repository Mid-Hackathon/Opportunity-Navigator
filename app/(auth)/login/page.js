import { Suspense } from "react";
import AuthCard from "../auth-card";
import AuthForm from "../auth-form";
import OAuthErrorMessage from "../oauth-error-message";
import PasswordUpdatedMessage from "../password-updated-message";

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      description="Log in to continue to your opportunities."
    >
      <Suspense fallback={null}>
        <PasswordUpdatedMessage />
        <OAuthErrorMessage />
      </Suspense>
      <AuthForm mode="login" />
    </AuthCard>
  );
}

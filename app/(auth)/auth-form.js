"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getAuthErrorMessage } from "../../lib/auth-errors";
import { getProfileDestination } from "../../lib/profile";
import { createClient } from "../../lib/supabase/client";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function TextField({ id, label, type = "text", value, onChange, ...props }) {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-slate-700">
      {label}
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        {...props}
      />
    </label>
  );
}

export default function AuthForm({ mode }) {
  const router = useRouter();
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const isSignup = mode === "signup";
  const isLogin = mode === "login";
  const isForgotPassword = mode === "forgot-password";
  const isResetPassword = mode === "reset-password";

  function updateValue(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isResetPassword && !emailPattern.test(values.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    if (isSignup && !values.fullName.trim()) {
      setError("Enter your full name.");
      return;
    }

    if ((isSignup || isResetPassword) && values.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (
      (isSignup || isResetPassword) &&
      values.password !== values.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      let result;

      if (isSignup) {
        result = await supabase.auth.signUp({
          email: values.email.trim(),
          password: values.password,
          options: { data: { full_name: values.fullName.trim() } },
        });
      } else if (isLogin) {
        result = await supabase.auth.signInWithPassword({
          email: values.email.trim(),
          password: values.password,
        });
      } else if (isForgotPassword) {
        result = await supabase.auth.resetPasswordForEmail(values.email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
      } else {
        result = await supabase.auth.updateUser({ password: values.password });
      }

      if (result.error) {
        setError(getAuthErrorMessage(result.error));
        return;
      }

      if (isForgotPassword) {
        setSuccess("Check your email");
      } else if (isResetPassword) {
        router.replace("/login?passwordUpdated=1");
      } else {
        const destination = await getProfileDestination(
          supabase,
          result.data?.user?.id,
        );
        router.replace(destination);
        router.refresh();
      }
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setGoogleLoading(true);

    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (oauthError) {
        setError(`Google sign-in failed. ${getAuthErrorMessage(oauthError)}`);
      }
    } catch (requestError) {
      setError(`Google sign-in failed. ${getAuthErrorMessage(requestError)}`);
    } finally {
      setGoogleLoading(false);
    }
  }

  const submitLabel = isSignup
    ? "Create account"
    : isLogin
      ? "Log in"
      : isForgotPassword
        ? "Send reset link"
        : "Update password";
  const loadingLabel = isSignup
    ? "Creating account..."
    : isLogin
      ? "Logging in..."
      : isForgotPassword
        ? "Sending..."
        : "Updating password...";

  return (
    <>
      {success && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {success}
        </p>
      )}
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        {isSignup && (
          <TextField
            id="fullName"
            label="Full name"
            autoComplete="name"
            value={values.fullName}
            onChange={updateValue}
            required
          />
        )}
        {!isResetPassword && (
          <TextField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={updateValue}
            required
          />
        )}
        {(isSignup || isLogin || isResetPassword) && (
          <TextField
            id="password"
            label={isResetPassword ? "New password" : "Password"}
            type="password"
            autoComplete={
              isResetPassword || isSignup ? "new-password" : "current-password"
            }
            value={values.password}
            onChange={updateValue}
            minLength={8}
            required
          />
        )}
        {(isSignup || isResetPassword) && (
          <TextField
            id="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={updateValue}
            minLength={8}
            required
          />
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || googleLoading}
          className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? loadingLabel : submitLabel}
        </button>
      </form>

      {(isLogin || isSignup) && (
        <>
          <div className="my-6 flex items-center gap-3 text-sm text-slate-500">
            <span className="h-px flex-1 bg-slate-200" />
            <span>or</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading || googleLoading}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </button>
        </>
      )}

      {isLogin && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            href="/forgot-password"
            className="font-medium text-emerald-700 hover:text-emerald-800"
          >
            Forgot password?
          </Link>
          <p className="text-slate-600">
            New here?{" "}
            <Link
              href="/signup"
              className="font-medium text-emerald-700 hover:text-emerald-800"
            >
              Sign up
            </Link>
          </p>
        </div>
      )}
      {isSignup && (
        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-emerald-700 hover:text-emerald-800"
          >
            Log in
          </Link>
        </p>
      )}
      {(isForgotPassword || isResetPassword) && (
        <p className="mt-5 text-center text-sm">
          <Link
            href="/login"
            className="font-medium text-emerald-700 hover:text-emerald-800"
          >
            Back to log in
          </Link>
        </p>
      )}
    </>
  );
}

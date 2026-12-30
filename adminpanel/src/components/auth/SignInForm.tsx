"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircleIcon } from "@/components/Icons";
import { loginAdmin } from "@/lib/api";

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail.includes("@") || trimmedPassword.length === 0) {
      setError("Enter your HEMS email address and password.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await loginAdmin(trimmedEmail, trimmedPassword, remember);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please verify your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {error && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container rounded-sm p-3.5 flex items-center gap-2.5"
        >
          <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
          <span className="font-body text-body-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-email"
            className="font-label text-label-sm text-navy"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy placeholder:text-muted-text focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-state-change"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="font-label text-label-sm text-navy"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="font-label text-label-sm text-primary hover:text-primary-hover transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy placeholder:text-muted-text focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-state-change"
          />
        </div>

        <label className="inline-flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="rounded-sm border-outline text-primary focus:ring-primary"
          />
          <span className="font-body text-body-sm text-body-text">
            Keep me signed in on this workstation
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="block w-full py-3 rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change text-center cursor-pointer"
        >
          {submitting ? "Signing in..." : "Sign in to Admin"}
        </button>
      </form>
    </>
  );
}

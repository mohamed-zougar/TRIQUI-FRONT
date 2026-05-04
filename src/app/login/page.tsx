"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthShell } from "@/components/layout/AuthShell";
import { authApi, ApiError } from "@/lib/api";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState(searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const response = await authApi.login({ identifier: identifier.trim(), password });
      router.replace(response.user.onboardingCompleted ? "/client" : "/onboarding");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        const details = err.details as { code?: string; email?: string } | null;
        if (details?.code === "EMAIL_NOT_VERIFIED" && details.email) {
          router.replace(`/email-confirmation?email=${encodeURIComponent(details.email)}`);
          return;
        }
      }
      setError(err instanceof ApiError ? err.message : "Unable to log in.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your shipments and trips."
      showBack
      footer={
        <span className="text-[var(--color-fg-muted)]">
          Don&rsquo;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-[var(--color-brand-600)] hover:underline">
            Create one
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Email or phone"
          placeholder="you@example.com or 6 12 34 56 78"
          autoComplete="username"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {error ? <Alert tone="error">{error}</Alert> : null}

        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
          Log in
        </Button>

        <div className="text-center">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-[var(--color-fg-secondary)] hover:text-[var(--color-brand-600)]"
          >
            Forgot password?
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}

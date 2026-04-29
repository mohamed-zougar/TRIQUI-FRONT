"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

function EmailConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = useMemo(() => searchParams.get("email") || "", [searchParams]);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (!email) return;

    const sendInitialOTP = async () => {
      setIsSending(true);
      setError("");
      try {
        await authSendOTP(email);
        setInfo("A verification code has been sent to your email.");
        setCountdown(30);
      } catch (err: any) {
        setError(err.message || "Unable to send verification code.");
      } finally {
        setIsSending(false);
      }
    };

    sendInitialOTP();
  }, [email]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const handleResend = async () => {
    if (!email || countdown > 0) return;
    setIsSending(true);
    setError("");
    setInfo("");
    try {
      await authSendOTP(email);
      setInfo("A new code has been sent.");
      setCountdown(30);
    } catch (err: any) {
      setError(err.message || "Unable to resend verification code.");
    } finally {
      setIsSending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setError("Missing email address. Please sign up again.");
      return;
    }

    if (!otp.trim()) {
      setError("Please enter your OTP code.");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      await authVerifyOTP(email, otp.trim());
      router.push(`/onboarding?email=${encodeURIComponent(email)}`);
    } catch (err: any) {
      setError(err.message || "Invalid code.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="bg-triqiRed pt-14 pb-20 px-6 rounded-b-3xl">
        <h1 className="text-white text-3xl font-bold text-center">Confirm Your Email</h1>
      </div>

      <div className="flex-1 bg-white mx-5 -mt-8 rounded-t-3xl rounded-b-3xl shadow-lg p-6 flex flex-col z-10">
        <p className="text-gray-800 text-base font-semibold mt-4 text-center">Enter OTP to continue</p>
        <p className="text-gray-600 text-sm mt-3 text-center">
          We sent a verification code to <span className="font-bold text-gray-900">{email || "your email"}</span>.
        </p>

        <form onSubmit={handleVerify} className="mt-6">
          <Input
            label="OTP Code"
            placeholder="Enter 6-digit code"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            required
          />

          {info && <p className="text-xs text-green-700 bg-green-50 p-2 rounded-lg mb-3">{info}</p>}
          {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg mb-3">{error}</p>}

          <Button type="submit" variant="primary" disabled={isVerifying || isSending || !email}>
            {isVerifying ? "Verifying..." : "Verify OTP"}
          </Button>
        </form>

        <div className="text-center mt-5">
          <button
            type="button"
            onClick={handleResend}
            disabled={isSending || countdown > 0 || !email}
            className="text-sm font-semibold text-triqiRed disabled:text-gray-400"
          >
            {isSending ? "Sending..." : countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
          </button>
        </div>

        <div className="mt-auto pt-8">
          <Link
            href="/login"
            className="w-full block rounded-xl bg-gray-100 text-gray-700 font-bold py-3 text-center hover:bg-gray-200"
          >
            Back to Log In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function EmailConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-triqiRed" />
        </div>
      }
    >
      <EmailConfirmationContent />
    </Suspense>
  );
}

async function authSendOTP(email: string) {
  const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();
  if (!response.ok) {
    const detail = data.providerError ? `${data.message || "Failed to send code."} ${data.providerError}` : data.message;
    throw new Error(detail || "Failed to send code.");
  }

  return data;
}

async function authVerifyOTP(email: string, code: string) {
  const response = await fetch("http://localhost:5000/api/auth/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Invalid code.");
  }

  return data;
}

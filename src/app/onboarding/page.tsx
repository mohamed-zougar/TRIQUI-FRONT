"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = useMemo(() => searchParams.get("email") || "", [searchParams]);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      setPreviewUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      if (previewUrl) {
        localStorage.setItem("triqi_pending_profile_picture", previewUrl);
      }
      router.push(`/login${email ? `?email=${encodeURIComponent(email)}` : ""}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    router.push(`/login${email ? `?email=${encodeURIComponent(email)}` : ""}`);
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="bg-triqiRed pt-14 pb-20 px-6 rounded-b-3xl">
        <h1 className="text-white text-3xl font-bold text-center">Set Your Profile Picture</h1>
      </div>

      <div className="flex-1 bg-white mx-5 -mt-8 rounded-t-3xl rounded-b-3xl shadow-lg p-6 flex flex-col z-10">
        <p className="text-gray-600 text-sm text-center mt-2">
          Add a profile photo now, or skip and do it later.
        </p>

        <div className="mt-6 flex flex-col items-center">
          <div className="w-28 h-28 rounded-full bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
            {previewUrl ? (
              <img src={previewUrl} alt="Profile preview" className="w-full h-full object-cover" />
            ) : (
              <span className="text-gray-400 text-xs text-center px-2">No photo selected</span>
            )}
          </div>

          <label className="mt-4 inline-flex items-center justify-center rounded-full border border-triqiRed text-triqiRed font-semibold px-4 py-2 cursor-pointer hover:bg-red-50">
            Upload Picture
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
        </div>

        <div className="mt-8 space-y-3">
          <Button type="button" variant="primary" onClick={handleContinue} disabled={isSaving}>
            {isSaving ? "Saving..." : "Continue"}
          </Button>

          <button
            type="button"
            onClick={handleSkip}
            className="w-full rounded-full bg-gray-100 text-gray-700 font-bold py-3 hover:bg-gray-200"
          >
            Skip for now
          </button>
        </div>

        <div className="text-center mt-auto pt-6">
          <Link href="/login" className="text-xs text-gray-500 hover:text-triqiRed font-semibold">
            Back to Log In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-triqiRed" />
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}

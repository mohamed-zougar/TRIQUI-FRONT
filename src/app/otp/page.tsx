/**
 * Page OTP (Verification Code) — /otp?email=xxx
 * 
 * Justification pour le prof : On lit l'email depuis les paramètres URL (searchParams).
 * L'utilisateur saisit le code à 6 chiffres reçu par email.
 * On utilise useRef pour gérer le "focus automatique" entre les cases (UX mobile).
 * Un timer de 60 secondes empêche le spam de "Resend Code".
 * Si le code est correct, le backend renvoie un resetToken qu'on passe à la page suivante.
 */
"use client";

import React, { useRef, useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Button from "@/components/ui/Button";
import { authAPI } from "@/lib/api";

// Composant interne qui utilise useSearchParams (nécessite Suspense en Next.js 14)
function OTPContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  // 6 cases pour le code OTP
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Timer pour le bouton "Resend Code" (commence à 60 secondes)
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Décompte automatique chaque seconde
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Gestion de la saisie : on écrit le chiffre et on passe à la case suivante
  const handleChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return; // N'accepter que les chiffres

    const newCode = [...code];
    newCode[index] = value.slice(-1); // Prendre juste le dernier caractère
    setCode(newCode);

    // Auto-focus sur la case suivante
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Gestion du retour arrière : si la case est vide et qu'on appuie sur Backspace, revenir en arrière
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Gestion du copier-coller : remplir automatiquement les 6 cases
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted) {
      const newCode = ["", "", "", "", "", ""];
      for (let i = 0; i < 6; i++) newCode[i] = pasted[i] || "";
      setCode(newCode);
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
    }
  };

  // Soumission du code OTP → Appel API backend
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const finalCode = code.join("");
    if (finalCode.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authAPI.verifyOTP(email, finalCode);
      // Succès ! On passe le token temporaire à la page de réinitialisation
      router.push(`/reset-password?token=${encodeURIComponent(res.resetToken)}`);
    } catch (err: any) {
      setError(err.message || "Invalid code.");
    } finally {
      setIsLoading(false);
    }
  };

  // Renvoyer un nouveau code OTP
  const handleResend = async () => {
    if (!canResend) return;
    setCanResend(false);
    setCountdown(60);
    setError("");
    try {
      await authAPI.forgotPassword(email);
    } catch (err: any) {
      setError(err.message || "Unable to resend the code.");
    }
  };

  // Masquer l'email pour l'affichage (ex: am***@gmail.com)
  const maskedEmail = email
    ? email.replace(/(.{2})(.*)(@.*)/, "$1***$3")
    : "";

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header Rouge */}
      <div className="bg-triqiRed pt-12 pb-24 px-6 rounded-b-3xl relative">
        <button
          onClick={() => router.back()}
          className="absolute left-6 top-12 text-white p-1"
          aria-label="Back"
        >
          <ChevronLeft size={28} />
        </button>
        <h1 className="text-white text-2xl font-bold text-center mt-1">
          Verification Code
        </h1>
      </div>

      {/* Carte blanche */}
      <div className="flex-1 bg-white mx-5 -mt-12 rounded-t-3xl rounded-b-3xl shadow-lg p-6 z-10 flex flex-col mb-4">
        <p className="text-gray-500 font-medium mb-2 text-sm leading-relaxed text-center">
          Enter the 6-digit code sent to
        </p>
        <p className="text-gray-900 font-bold mb-8 text-sm text-center">
          {maskedEmail}
        </p>

        <form onSubmit={handleVerify} className="flex flex-col flex-1 gap-2">
          {/* Les 6 cases du code OTP */}
          <div
            className="flex justify-between px-1 py-4 gap-2"
            onPaste={handlePaste}
          >
            {code.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-14 rounded-2xl bg-[#F1F3F5] text-center text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-triqiRed transition-all"
                required
              />
            ))}
          </div>

          {/* Affichage des erreurs */}
          {error && (
            <div className="text-red-500 text-sm mt-2 text-center font-semibold bg-red-50 p-2 rounded-lg">
              {error}
            </div>
          )}

          <div className="mt-8">
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? "Verifying..." : "Verify Now"}
            </Button>
          </div>

          {/* Timer + Resend Code */}
          <div className="text-center mt-6">
            {canResend ? (
              <>
                <span className="text-xs text-gray-500 font-medium">
                  {"Didn't receive a code? "}
                </span>
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-xs font-bold text-triqiRed hover:underline"
                >
                  Resend Code
                </button>
              </>
            ) : (
              <span className="text-xs text-gray-500 font-medium">
                Resend available in{" "}
                <span className="font-bold text-triqiRed">{countdown}s</span>
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// Composant exporté avec Suspense (requis par Next.js 14 pour useSearchParams)
export default function OTPPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-triqiRed" />
        </div>
      }
    >
      <OTPContent />
    </Suspense>
  );
}

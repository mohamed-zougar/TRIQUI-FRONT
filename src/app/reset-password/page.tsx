/**
 * Page "Reset Password" (New Password) — /reset-password?token=xxx
 * 
 * Justification pour le prof : On lit le token temporaire depuis les paramètres URL.
 * Ce token a été généré par le backend après vérification du code OTP.
 * L'utilisateur saisit son nouveau mot de passe avec une barre de force visuelle.
 * Le backend vérifie le token, hache le nouveau mot de passe et le met à jour en BDD.
 */
"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, KeyRound } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { authAPI } from "@/lib/api";

/**
 * Calcul de la force du mot de passe
 * Justification pour le prof : On évalue la complexité du MDP selon 5 critères :
 *   - Longueur >= 6 caractères
 *   - Longueur >= 8 caractères
 *   - Contient au moins une majuscule
 *   - Contient au moins un chiffre
 *   - Contient au moins un caractère spécial
 */
function getPasswordStrength(pwd: string): {
  level: number;
  label: string;
  color: string;
} {
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  if (score <= 1) return { level: 1, label: "Weak", color: "#ef4444" };
  if (score <= 2) return { level: 2, label: "Fair", color: "#f59e0b" };
  if (score <= 3) return { level: 3, label: "Good", color: "#3b82f6" };
  return { level: 4, label: "Strong", color: "#22c55e" };
}

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const strength = getPasswordStrength(password);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validations côté client
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      await authAPI.resetPassword(token, password);
      router.push("/login");
    } catch (err: any) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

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
          New Password
        </h1>
      </div>

      {/* Carte blanche */}
      <div className="flex-1 bg-white mx-5 -mt-12 rounded-t-3xl rounded-b-3xl shadow-lg p-6 z-10 flex flex-col mb-4">
        {/* Icône Clé */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
            <KeyRound className="text-triqiRed" size={28} />
          </div>
        </div>

        <p className="text-gray-500 font-medium mb-8 text-sm leading-relaxed text-center">
          Create a new password. It should be different from your previous
          password.
        </p>

        <form onSubmit={handleReset} className="flex flex-col flex-1 gap-2">
          <Input
            label="New Password"
            placeholder="••••••••"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Barre de force du mot de passe — visible uniquement quand on tape */}
          {password.length > 0 && (
            <div className="mb-2 px-1">
              <div className="flex gap-1.5 mb-1">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-1.5 flex-1 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor:
                        i <= strength.level ? strength.color : "#e5e7eb",
                    }}
                  />
                ))}
              </div>
              <p
                className="text-xs font-semibold"
                style={{ color: strength.color }}
              >
                {strength.label}
              </p>
            </div>
          )}

          <Input
            label="Confirm Password"
            placeholder="••••••••"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {/* Affichage des erreurs */}
          {error && (
            <div className="text-red-500 text-sm mt-2 text-center font-semibold bg-red-50 p-2 rounded-lg">
              {error}
            </div>
          )}

          <div className="mt-8">
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? "Updating..." : "Submit New Password"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Composant exporté avec Suspense (requis par Next.js 14 pour useSearchParams)
export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-triqiRed" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}

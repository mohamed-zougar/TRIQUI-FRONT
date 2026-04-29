/**
 * Page "Forgot Password" — /forgot-password
 * 
 * Justification pour le prof : L'utilisateur entre son email.
 * On envoie un code OTP par email via le service Resend (backend).
 * Si le code est envoyé avec succès, on redirige vers la page /otp avec l'email en paramètre URL.
 */
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Mail } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { authAPI } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Appel API vers le backend → génère un OTP et envoie l'email
      await authAPI.forgotPassword(email);

      // Succès ! On redirige vers la page OTP en passant l'email dans l'URL
      router.push(`/otp?email=${encodeURIComponent(email)}`);
    } catch (err: any) {
      setError(err.message || "Unable to send the code.");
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
          Forgot Password
        </h1>
      </div>

      {/* Carte blanche */}
      <div className="flex-1 bg-white mx-5 -mt-12 rounded-t-3xl rounded-b-3xl shadow-lg p-6 z-10 flex flex-col mb-4">
        {/* Icône Email */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
            <Mail className="text-triqiRed" size={28} />
          </div>
        </div>

        <p className="text-gray-500 font-medium mb-8 text-sm leading-relaxed text-center">
          Enter your email address and we will send you a verification code to
          reset your password.
        </p>

        <form onSubmit={handleSendCode} className="flex flex-col flex-1 gap-2">
          <Input
            label="Email"
            placeholder="example@email.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
              {isLoading ? "Sending..." : "Send Code"}
            </Button>
          </div>

          {/* Lien retour au login */}
          <div className="text-center mt-6">
            <span className="text-xs text-gray-500 font-medium">
              Remember your password?{" "}
            </span>
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="text-xs font-bold text-triqiRed hover:underline"
            >
              Log In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

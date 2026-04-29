// Fichier d'accueil principal (Splash / Landing)
// Accessible à http://localhost:3000/

import React from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white px-6 pt-10 pb-8 w-full">
      <div className="flex-1 flex flex-col items-center justify-center -mt-10">
        <h1 className="text-6xl font-black tracking-tight mb-4">
          <span className="text-triqiRed">Tri</span>
          <span className="text-black">QI+</span>
        </h1>

        <p className="text-center text-gray-500 font-medium px-4 text-lg/snug">
          Smarter routes. Secure your deliveries.
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-4 pb-6 sm:pb-10">
        <Link href="/Login" className="w-full">
          <Button variant="primary">Login</Button>
        </Link>

        <Link href="/SignUp" className="w-full">
          <Button variant="secondary">Sign Up</Button>
        </Link>

        <div className="text-center mt-4">
          <Link
            href="/forgot-password"
            className="text-xs font-bold text-gray-800 hover:text-triqiRed transition-colors"
          >
            Request a New Password
          </Link>
        </div>
      </div>
    </div>
  );
}
/**
 * Page Dashboard (Placeholder) — /dashboard
 * 
 * Justification pour le prof : C'est la page sur laquelle l'utilisateur arrive après connexion.
 * Pour l'instant c'est un placeholder qui affiche le nom de l'utilisateur et un bouton de déconnexion.
 * Les vrais écrans (Création d'offre, Profil conducteur) arriveront dans les phases suivantes.
 * 
 * Protection : Si l'utilisateur n'a pas de token JWT valide dans son localStorage,
 * il est automatiquement redirigé vers la page de login.
 */
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, LogOut, User, Package, ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { authAPI } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // Vérification au chargement : est-ce que l'utilisateur est connecté ?
  useEffect(() => {
    const token = authAPI.getToken();
    const userData = authAPI.getUser();

    if (!token || !userData) {
      // Pas de token = pas connecté → redirection vers login
      router.replace("/Login");
      return;
    }

    setUser(userData);
  }, [router]);

  // Déconnexion : supprime le token et renvoie à l'accueil
  const handleLogout = () => {
    authAPI.logout();
    router.replace("/");
  };

  // Loader pendant la vérification
  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-triqiRed" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header Rouge */}
      <div className="bg-triqiRed pt-14 pb-16 px-6 rounded-b-3xl shadow-lg shadow-red-200/60">
        <h1 className="text-white text-xl font-bold text-center">
          Welcome, {user.firstName} 👋
        </h1>
        <p className="text-white/70 text-sm text-center mt-1">
          Your TriQI+ workspace
        </p>
      </div>

      {/* Carte blanche principale */}
      <div className="flex-1 bg-white mx-5 -mt-8 rounded-t-3xl rounded-b-3xl shadow-lg p-6 z-10 flex flex-col mb-4">
        {/* Carte profil utilisateur */}
        <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-red-50 to-white rounded-2xl mb-6 border border-red-100">
          <div className="w-14 h-14 bg-triqiRed/10 rounded-full flex items-center justify-center overflow-hidden">
            {user.profilePictureUrl ? (
              <img
                src={user.profilePictureUrl}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="text-triqiRed" size={24} />
            )}
          </div>
          <div>
            <p className="font-bold text-gray-900">{user.firstName}</p>
            <p className="text-xs text-gray-500 capitalize">
              Role: {user.role || "User"}
            </p>
            <p className="text-[11px] mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-gray-600 border border-gray-200">
              {user.accountType === "enterprise" ? <Building2 size={12} /> : <User size={12} />}
              {user.accountType === "enterprise" ? "Enterprise" : "Individual"}
            </p>
          </div>
        </div>

        {/* Placeholder fonctionnalités à venir */}
        <h2 className="text-sm font-bold text-gray-900 mb-3">Coming Soon</h2>

        <div className="space-y-3 mb-6">
              <button
                type="button"
                onClick={() => router.push("/ClientHome")}
                className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl text-left"
              >
                <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
                  <Package className="text-triqiRed" size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">
                    Create/View delivery offers
                  </p>
                  <p className="text-xs text-gray-400">Next phase</p>
                </div>
                <ChevronRight className="text-gray-300" size={18} />
              </button>

          <button
            type="button"
            onClick={() => router.push("/Profile")}
            className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl text-left"
          >
            <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
              <User className="text-triqiRed" size={18} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">
                Driver profile
              </p>
              <p className="text-xs text-gray-400">Open profile editor</p>
            </div>
            <ChevronRight className="text-gray-300" size={18} />
          </button>
        </div>

        {/* Message de succès */}
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-3">
            <span className="text-3xl">🚀</span>
          </div>
          <h2 className="text-base font-bold text-gray-900 mb-1">
            Login phase completed!
          </h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            You are logged in successfully. More features are coming soon.
          </p>
        </div>

        {/* Bouton Déconnexion */}
        <div className="mt-auto pt-4">
          <Button variant="secondary" onClick={handleLogout}>
            <LogOut size={18} className="mr-2" />
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
}

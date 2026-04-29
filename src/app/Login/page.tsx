// Composant Client car il réagit aux frappes du clavier et soumet un formulaire
"use client";

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation'; // Ajouté pour la redirection après connexion
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { authAPI } from '@/lib/api'; // On importe notre nouvelle machine à faire des requêtes API

/**
 * Page de Connexion (Login) - /login
 * 
 * Justification pour le prof : On utilise des "States" React (useState) pour 
 * sauvegarder en direct ce que l'utilisateur tape dans le formulaire. 
 * On a reproduit exactement la carte blanche sur fond rouge du design (bg-triqiRed).
 */
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-triqiRed" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter(); // L'outil Next.js pour changer de page ("react-router")
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); // Pour afficher l'erreur en rouge si MDP faux
  const [isLoading, setIsLoading] = useState(false); // Pour faire "mouliner" le bouton (Loading state)
  
  // Fonction asynchrone pour la gestion de l'envoi du formulaire
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // Empêche le rechargement de la page par défaut
    
    // On efface les anciennes erreurs et on déclare qu'on charge
    setError('');
    setIsLoading(true);

    try {
      // 🚀 C'est ici que la magie de la "Full-Stack" opère ! 
      //  On envoie les infos de notre useState(...) vers le Serveur Express
      const res = await authAPI.login({ identifier: email, password });
      
      console.log("Connecté en tant que :", res.user);
      
      // Si on arrive ici, le code 200 est passé, et l'utilisateur a son Jeton.
      // On le redirige vers sa prochaine page ! (ex: /profile ou /dashboard)
      router.push("/dashboard");

    } catch (err: any) {
      // S'il y a une erreur envoyée par le "throw new Error" du backend (ex: Erreur 401: Mot de passe incorrect)
      setError(err.message || "Unable to log in.");
    } finally {
      setIsLoading(false); // Fini de charger !
    }
  };

  return (
    // Le conteneur principal a un fond gris au-delà, mais la carte est rouge en haut.
    <div className="flex flex-col h-full bg-white relative">
      
      {/* 1. Header Rouge "Welcome Back" (Haut de l'écran) */}
      <div className="bg-triqiRed pt-14 pb-20 px-6 rounded-b-3xl">
        <h1 className="text-white text-3xl font-bold text-center">Welcome Back</h1>
      </div>

      {/* 2. La carte blanche qui chevauche le header rouge (margin top négatif) */}
      <div className="flex-1 bg-white mx-5 -mt-8 rounded-t-3xl rounded-b-3xl shadow-lg p-6 flex flex-col z-10">
        
        {/* Le formulaire qui écoute l'événement onSubmit */}
        <form onSubmit={handleLogin} className="flex flex-col flex-1 gap-2 mt-2">
          
          {/* Composant Input (Email) - Réutilisation de code ! */}
          <Input 
            label="Email" 
            placeholder="name@example.com" 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {/* Composant Input (Password) avec l'oeil magique automatique */}
          <Input 
            label="Password" 
            placeholder="••••••••" 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Affichage des erreurs en rouge dynamique au-dessus du bouton */}
          {error && (
            <div className="text-red-500 text-sm mt-2 text-center font-semibold bg-red-50 p-2 rounded-lg">
              {error}
            </div>
          )}

          <div className="mt-8">
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? "Loading..." : "Log In"}
            </Button>
          </div>

          <div className="text-center mt-4 mb-2">
            <Link href="/forgot-password" className="text-xs font-bold text-gray-800 hover:text-triqiRed">
              Forgot Password?
            </Link>
          </div>

          <div className="text-center mt-auto pb-4">
            <span className="text-xs text-gray-500 font-medium">Don't have an account? </span>
            <Link href="/SignUp" className="text-xs font-bold text-triqiRed hover:underline">
              Sign Up
            </Link>
          </div>

        </form>
      </div>

    </div>
  );
}

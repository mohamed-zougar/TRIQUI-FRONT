"use client"; // Indique à Next.js que ce composant a besoin du navigateur (car il gère l'état 'showPassword')

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react'; // Icônes légères importées

// Interface TypeScript pour contraindre strictement les propriétés
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string; // Le texte au dessus de l'input (ex: "Phone Number")
  prefixNode?: React.ReactNode; // Quelque chose à mettre à gauche (ex: le "+213")
}

/**
 * Composant Input (Champ de texte) Réutilisable
 * 
 * Justification : Tous les champs de ton application (Login, Sign Up...) ont le même fond gris clair, 
 * les bords arrondis (rounded-xl), et le texte au-dessus. Cette logique est gérée ici une seule fois.
 * BONUS : Le système pour masquer/afficher le mot de passe (l'œil) est géré automatiquement !
 */
export default function Input({ label, type = 'text', prefixNode, className = '', ...props }: InputProps) {
  // L'état (state) pour gérer si on montre le mot de passe (type text) ou si on le cache (type password)
  const [showPassword, setShowPassword] = useState(false);
  
  // Si le type natif était 'password', on doit vérifier si showPassword est vrai ou pas
  const isPasswordType = type === 'password';
  const currentType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`flex flex-col mb-4 ${className}`}>
      {/* Si un label est fourni, on l'affiche au dessus */}
      {label && (
        <label className="text-sm font-semibold text-gray-700 mb-1 ml-1">{label}</label>
      )}

      {/* Le conteneur du champ de saisie (fond gris, flex) */}
      <div className="flex items-center bg-[#F1F3F5] rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-triqiRed transition-all">
        
        {/* S'il y a un préfixe (ex: "+213"), on l'affiche à gauche */}
        {prefixNode && <div className="mr-3 text-gray-500 font-medium">{prefixNode}</div>}

        {/* Le champ de saisie lui-même */}
        <input 
          type={currentType}
          className="bg-transparent flex-1 w-full text-gray-900 placeholder-gray-400 font-medium"
          {...props}
        />

        {/* L'icône (œil) uniquement si c'est un champ mot de passe */}
        {isPasswordType && (
          <button 
            type="button" 
            onClick={() => setShowPassword(!showPassword)}
            className="text-gray-500 hover:text-gray-700 focus:outline-none ml-2"
          >
            {/* Si c'est visible, on montre l'œil barré (pour cacher). Sinon on montre l'œil normal pour dévoiler */}
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
    </div>
  );
}

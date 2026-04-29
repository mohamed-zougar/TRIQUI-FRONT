import React from 'react';

// Explication TS (TypeScript) pour le prof : On définit ici exactement 
// ce qu'un bouton a le droit de recevoir (texte, type 'submit' ou 'button', couleur rouge ou gris)
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
  children: React.ReactNode;
}

/**
 * Composant Bouton Réutilisable (UI Component)
 * 
 * Justification : On factorise le style du bouton ici. Si on veut arrondir TOUS les boutons
 * demain, on le fait ici (rounded-full) et ça se change partout ! Ça évite la duplication de code.
 */
export default function Button({ 
  variant = 'primary', 
  fullWidth = true, 
  children, 
  className = '',
  ...props 
}: ButtonProps) {
  
  // Le style de base commun à tous les boutons (padding, arrondi, texte centré)
  let baseStyle = "font-bold py-3 px-4 rounded-full transition-colors flex justify-center items-center text-sm md:text-base";
  
  // On change la couleur selon la 'variante' choisie
  if (variant === 'primary') {
    baseStyle += " bg-triqiRed text-white hover:bg-red-700"; // Rouge TriQI+
  } else if (variant === 'secondary') {
    baseStyle += " bg-gray-200 text-gray-800 hover:bg-gray-300"; // Gris (ex: bouton Sign Up de l'accueil)
  } else if (variant === 'outline') {
    baseStyle += " border-2 border-triqiRed text-triqiRed hover:bg-red-50"; // Rouge mais transparent
  }

  // Option: Si fullWidth est vrai (par défaut oui), le bouton prend 100% de la largeur du parent
  if (fullWidth) {
    baseStyle += " w-full";
  }

  // className="${baseStyle} ${className}" : Permet d'ajouter des styles custom à l'appel si besoin
  return (
    <button className={`${baseStyle} ${className}`} {...props}>
      {children}
    </button>
  );
}

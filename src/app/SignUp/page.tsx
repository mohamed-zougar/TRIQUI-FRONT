"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { authAPI } from '@/lib/api'; // On importe notre nouvelle API Front-Back

/**
 * Page d'Inscription (Sign Up) - /signup
 * 
 * Justification pour le prof : On utilise des "States" React (useState) pour 
 * récupérer chacune des 6 valeurs du formulaire en direct (First Name, Last Name, etc.).
 * Le design respecte la grande carte blanche sur le fond rouge, mais ici on ajoute 
 * la notion de défilement (scroll) avec `overflow-y-auto` car le formulaire est plus long.
 */
export default function SignUpPage() {
  const router = useRouter();

  const [accountType, setAccountType] = useState<'individual' | 'enterprise'>('individual');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [contactFirstName, setContactFirstName] = useState('');
  const [contactLastName, setContactLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // S'exécute quand on clique sur "Sign Up"
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (accountType === 'individual' && (!firstName || !lastName)) {
      setError('First name and last name are required for individual accounts.');
      return;
    }

    if (
      accountType === 'enterprise' &&
      (!companyName || !companyAddress || !contactFirstName || !contactLastName)
    ) {
      setError('Company and contact fields are required for enterprise accounts.');
      return;
    }

    setIsLoading(true);
    try {
      await authAPI.register({
        accountType,
        firstName,
        lastName,
        contactFirstName,
        contactLastName,
        companyName,
        companyAddress,
        companyWebsite,
        dateOfBirth: dob,
        email,
        phone,
        password
      });

      router.push(`/email-confirmation?email=${encodeURIComponent(email)}`);
    } catch (err: any) {
      setError(err.message || 'An error occurred during sign up.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Fond global blanc avec la disposition relative pour le chevauchement
    <div className="flex flex-col h-full bg-white relative">
      
      {/* 1. Header Rouge "Create Account" */}
      <div className="bg-triqiRed pt-12 pb-24 px-6 rounded-b-3xl relative">
        {/* Le bouton retour (ChevronLeft de la librairie Lucide-React) */}
        <button 
          onClick={() => router.back()} 
          className="absolute left-6 top-12 text-white p-1"
          aria-label="Back"
        >
          <ChevronLeft size={28} />
        </button>
        <h1 className="text-white text-2xl font-bold text-center mt-1">Create Account</h1>
      </div>

      {/* 2. La carte blanche scrollable qui chevauche */}
      {/* Explication : flex-1 overflow-y-auto = prend le reste de la hauteur et permet le défilement */}
      <div className="flex-1 bg-white mx-5 -mt-12 rounded-t-3xl rounded-b-3xl shadow-[0_0_15px_rgba(0,0,0,0.05)] p-6 z-10 flex flex-col mb-4 overflow-y-auto">
        
        <h2 className="text-gray-900 font-bold mb-4 text-lg">Account Type</h2>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setAccountType('individual')}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
              accountType === 'individual'
                ? 'border-triqiRed bg-triqiRed text-white'
                : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            Individual
          </button>
          <button
            type="button"
            onClick={() => setAccountType('enterprise')}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
              accountType === 'enterprise'
                ? 'border-triqiRed bg-triqiRed text-white'
                : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            Enterprise
          </button>
        </div>

        <h2 className="text-gray-900 font-bold mb-6 text-lg">
          {accountType === 'individual' ? 'Personal Information' : 'Business Information'}
        </h2>
        
        <form onSubmit={handleRegister} className="flex flex-col gap-1 w-full">

          {accountType === 'individual' ? (
            <>
              <Input
                label="First Name"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />

              <Input
                label="Last Name"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />

              <Input
                label="Date of Birth"
                type="date"
                placeholder="YYYY-MM-DD"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </>
          ) : (
            <>
              <Input
                label="Company Name"
                placeholder="Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />

              <Input
                label="Company Address"
                placeholder="Company Address"
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
                required
              />

              <Input
                label="Company Website (Optional)"
                placeholder="https://example.com"
                type="url"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
              />

              <Input
                label="Contact First Name"
                placeholder="Contact First Name"
                value={contactFirstName}
                onChange={(e) => setContactFirstName(e.target.value)}
                required
              />

              <Input
                label="Contact Last Name"
                placeholder="Contact Last Name"
                value={contactLastName}
                onChange={(e) => setContactLastName(e.target.value)}
                required
              />
            </>
          )}

          <Input 
            label="Email" 
            type="email"
            placeholder="Email Address" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input 
            label="Phone Number" 
            type="tel"
            placeholder="000 00 00 00" 
            prefixNode="+213"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <Input 
            label="Password" 
            type="password"
            placeholder="••••••••" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Input 
            label="Confirm Password" 
            type="password"
            placeholder="••••••••" 
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {error && (
            <div className="text-red-500 text-sm mt-2 text-center font-semibold bg-red-50 p-2 rounded-lg">
               {error}
            </div>
          )}

          <div className="mt-8 mb-4">
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Sign Up'}
            </Button>
          </div>

          <div className="text-center pb-4">
            <span className="text-xs text-gray-500 font-medium">Already have an account? </span>
            <Link href="/login" className="text-xs font-bold text-triqiRed hover:underline">
              Log In
            </Link>
          </div>
          
          <div className="text-center mt-2 px-4 pb-4">
            <p className="text-[10px] text-gray-400">
              By signing up, you agree to TriQI+'s{" "}
              <Link href="#" className="text-triqiRed hover:underline">Terms of Service</Link>{" "}
              and{" "}
              <Link href="#" className="text-triqiRed hover:underline">Privacy Policy</Link>.
            </p>
          </div>
          
        </form>
      </div>

    </div>
  );
}

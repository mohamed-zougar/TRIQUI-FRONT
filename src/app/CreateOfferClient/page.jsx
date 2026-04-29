"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { postsAPI } from "@/lib/api";

/** Reuse the same wilaya list approach (you can move this to a shared file later) */
const WILAYAS_RAW = [
  "Alger",
  "Adrar",
  "Aïn Defla",
  "Aïn Témouchent",
  "Alger",
  "Annaba",
  "Batna",
  "Béchar",
  "Beni Abbès",
  "Béni Bounès",
  "Blida",
  "Bordj Bou Arreridj",
  "Bouira",
  "Boumerdès",
  "Chlef",
  "Constantine",
  "Dély Ibrahim",
  "Djelfa",
  "El Bayadh",
  "El Oued",
  "El Tarf",
  "Ghardaia",
  "Guelma",
  "Hydra",
  "Illizi",
  "Jijel",
  "Khenchela",
  "Kouba",
  "Laghouat",
  "Larbaa",
  "Mascara",
  "Médéa",
  "Mila",
  "Mostaganem",
  "M'Sila",
  "Naâma",
  "Oran",
  "Ouargla",
  "Oum El Bouaghi",
  "Saïda",
  "Sidi Bel Abbès",
  "Sidi Aïch",
  "Skikda",
  "Souk Ahras",
  "Tamanrasset",
  "Tébessa",
  "Tiaret",
  "Tindouf",
  "Tipasa",
  "Tissemsilt",
  "Tizi Ouzou",
  "Touat",
  "Trézel",
  "Tunis",
];

const WILAYAS = Array.from(new Set(WILAYAS_RAW)).sort((a, b) =>
  a.localeCompare(b, "fr", { sensitivity: "base" })
);

function normalize(s) {
  return (s ?? "")
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Same “search select” as shipper */
function SearchSelect({
  label,
  placeholder,
  icon,
  value,
  onChange,
  options,
  disabled,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return options;
    return options.filter((o) => normalize(o).includes(q));
  }, [options, query]);

  useEffect(() => {
    function onDocDown(e) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
        {label}
      </label>

      <div className="h-12 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center overflow-hidden">
        <input
          value={open ? query : value}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          disabled={disabled}
          className="flex-1 h-full px-4 text-[14px] outline-none placeholder:text-[#9CA3AF]"
          placeholder={placeholder}
        />

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="h-full w-12 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30]"
          aria-label="Ouvrir la liste"
          disabled={disabled}
        >
          <span className="text-[18px]">{icon}</span>
        </button>
      </div>

      {open && !disabled && (
        <div className="absolute z-20 mt-2 w-full rounded-[12px] border border-[#E5E7EB] bg-white shadow-lg overflow-hidden">
          <div className="max-h-56 overflow-auto">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-[13px] text-[#6B7280]">
                Aucun résultat
              </div>
            ) : (
              filtered.map((opt) => {
                const selected = opt === value;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={[
                      "w-full px-4 py-3 text-left text-[14px] hover:bg-[#F9FAFB] transition",
                      selected ? "bg-[#FFF1F0] text-[#111827]" : "text-[#111827]",
                    ].join(" ")}
                  >
                    <span className="font-semibold">{opt}</span>
                    {selected ? (
                      <span className="ml-2 text-[#FF3B30] font-bold">✓</span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreateOfferClient() {
  const inputId = useId();

  const [description, setDescription] = useState("");
  const [weightKg, setWeightKg] = useState("");

  // Changed: ask for volume directly instead of dimensions
  const [volumeM3, setVolumeM3] = useState("");

  // Replace free text with selectable wilayas
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [phone, setPhone] = useState(""); // number only, prefix is displayed

  // Remove default pic (start empty)
  const [photos, setPhotos] = useState([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function onAddPhotos(files) {
    if (!files || files.length === 0) return;

    const newItems = Array.from(files).map((file) => ({
      id: crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      url: URL.createObjectURL(file),
      file,
    }));

    setPhotos((prev) => [...prev, ...newItems]);
  }

  function removePhoto(id) {
    setPhotos((prev) => {
      const toRemove = prev.find((p) => p.id === id);
      if (toRemove?.file) URL.revokeObjectURL(toRemove.url);
      return prev.filter((p) => p.id !== id);
    });
  }

  // Mandatory fields + basic numeric check + at least 1 photo + from != to
  const isValid = useMemo(() => {
    const kg = Number(weightKg);
    const hasKg = weightKg !== "" && Number.isFinite(kg) && kg > 0;

    const vol = Number(volumeM3);
    const hasVol = volumeM3 !== "" && Number.isFinite(vol) && vol > 0;

    return (
      description.trim() &&
      hasKg &&
      hasVol &&
      from.trim() &&
      to.trim() &&
      from !== to &&
      phone.trim() &&
      photos.length > 0
    );
  }, [description, weightKg, volumeM3, from, to, phone, photos.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      // For now we keep the existing "image" field your backend expects.
      // You are currently using local preview URLs; sending the first one is ok as a placeholder.
      // If you want real upload later, you’ll need multipart/form-data + server storage.
      const image = photos?.[0]?.url || null;

      await postsAPI.createClientPost({
        image,
        description,
        weight: weightKg,
        volume: volumeM3,
        origin_wilaya: from,
        destination: to,
        phone,
      });

      // Go to confirmation page after successful POST
      window.location.href = "/CreateOfferClient/Confirmation";
    } catch (err) {
      setSubmitError(err?.message || "Failed to publish.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6] pb-8">
      <header className="px-4 pt-4 pb-4 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-3">
          <Link
            href="/ClientHome"
            className="text-[#374151] text-[20px] leading-none"
            aria-label="Retour"
          >
            ←
          </Link>
          <h1 className="text-[17px] font-extrabold text-[#1F2937]">
            Créer une livraison
          </h1>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        {/* Expédition */}
        <section className="px-4 pt-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[#FF3B30] text-[18px]">🗂</span>
            <h2 className="text-[16px] font-extrabold text-[#1F2937]">
              Détails de l&apos;expédition
            </h2>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#374151] mb-2">
              Description du produit
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez ce que vous envoyez (ex: Meuble en bois, Vêtements...)"
              className="w-full h-32 rounded-[14px] border border-[#D9DEE7] bg-[#EEF1F5] px-4 py-3 text-[14px] text-[#374151] placeholder:text-[#9CA3AF] outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div>
              <label className="block text-[13px] font-bold text-[#374151] mb-2">
                Poids (kg)
              </label>
              <div className="h-12 rounded-[14px] border border-[#D9DEE7] bg-[#EEF1F5] px-3 flex items-center justify-between">
                <input
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="w-full bg-transparent text-[14px] text-[#374151] outline-none placeholder:text-[#9CA3AF]"
                  aria-label="Poids en kilogrammes"
                />
                <span className="text-[13px] text-[#9CA3AF] ml-2">kg</span>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold text-[#374151] mb-2">
                Volume (m³)
              </label>
              <div className="h-12 rounded-[14px] border border-[#D9DEE7] bg-[#EEF1F5] px-3 flex items-center justify-between">
                <input
                  value={volumeM3}
                  onChange={(e) => setVolumeM3(e.target.value)}
                  inputMode="decimal"
                  placeholder="Ex: 0.12"
                  className="w-full bg-transparent text-[14px] text-[#374151] outline-none placeholder:text-[#9CA3AF]"
                  aria-label="Volume en mètres cubes"
                />
                <span className="text-[13px] text-[#9CA3AF] ml-2">m³</span>
              </div>
            </div>
          </div>

          {/* Photos */}
          <div className="mt-5">
            <label className="block text-[13px] font-bold text-[#374151] mb-3">
              Photos du produit
            </label>

            <input
              id={inputId}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => onAddPhotos(e.target.files)}
            />

            <div className="flex items-start gap-3 flex-wrap">
              <label
                htmlFor={inputId}
                className="cursor-pointer w-[92px] h-[92px] rounded-[16px] border-2 border-dashed border-[#C8D0DD] bg-[#F8FAFC] flex flex-col items-center justify-center text-[#98A2B3]"
                aria-label="Ajouter des photos"
                title="Ajouter des photos"
              >
                <span className="text-[20px]">📷</span>
                <span className="text-[11px] font-bold mt-1">AJOUTER</span>
              </label>

              {photos.map((p) => (
                <div key={p.id} className="relative">
                  <img
                    src={p.url}
                    alt="produit"
                    className="w-[92px] h-[92px] rounded-[16px] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(p.id)}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-[#E5E7EB] text-[#FF3B30] text-[14px] grid place-items-center"
                    aria-label="Supprimer"
                    title="Supprimer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {photos.length === 0 && (
              <div className="mt-2 text-[12px] text-[#6B7280]">
                Ajoute au moins 1 photo pour publier.
              </div>
            )}
          </div>
        </section>

        {/* Lieu */}
        <section className="px-4 pt-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[#FF3B30] text-[18px]">📍</span>
            <h2 className="text-[16px] font-extrabold text-[#1F2937]">
              Lieu et Destination
            </h2>
          </div>

          <div className="space-y-4">
            <SearchSelect
              label="Point de départ"
              placeholder="Choisissez une wilaya..."
              icon="📍"
              value={from}
              onChange={setFrom}
              options={WILAYAS}
            />

            <SearchSelect
              label="Destination"
              placeholder="Choisissez une wilaya..."
              icon="🚩"
              value={to}
              onChange={setTo}
              options={WILAYAS}
            />

            {from && to && from === to && (
              <div className="text-[12px] text-[#FF3B30] font-bold">
                Point de départ et destination doivent être différents.
              </div>
            )}
          </div>
        </section>

        {/* Contact */}
        <section className="px-4 pt-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[#FF3B30] text-[18px]">🪪</span>
            <h2 className="text-[16px] font-extrabold text-[#1F2937]">
              Informations de contact
            </h2>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#374151] mb-2">
              Numéro de téléphone
            </label>

            <div className="h-12 rounded-[14px] border border-[#D9DEE7] bg-[#EEF1F5] px-3 flex items-center gap-3">
              <span className="text-[14px] text-[#9CA3AF]">+33</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                placeholder="6 12 34 56 78"
                className="w-full bg-transparent text-[14px] text-[#374151] outline-none placeholder:text-[#9CA3AF]"
                aria-label="Numéro de téléphone"
              />
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="px-4 pt-10">
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className={[
              "w-full h-14 rounded-[16px] text-white text-[15px] font-extrabold flex items-center justify-center",
              isValid && !isSubmitting
                ? "bg-[#FF3B30] shadow-[0_8px_18px_rgba(255,59,48,0.25)]"
                : "bg-[#FCA5A5] cursor-not-allowed shadow-none",
            ].join(" ")}
          >
            {isSubmitting ? "Publishing..." : "🚀 Publier la livraison"}
          </button>

          {submitError && (
            <div className="mt-3 text-[12px] text-[#FF3B30] font-bold">
              {submitError}
            </div>
          )}

          {!isValid && (
            <div className="mt-3 text-[12px] text-[#6B7280]">
              Remplis tous les champs pour publier.
            </div>
          )}
        </div>
      </form>
    </main>
  );
}
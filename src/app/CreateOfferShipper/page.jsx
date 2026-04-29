"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { postsAPI } from "@/lib/api";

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

function PassageModal({ open, onClose, allWilayas, selected, setSelected }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return allWilayas;
    return allWilayas.filter((w) => normalize(w).includes(q));
  }, [allWilayas, query]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  if (!open) return null;

  function toggle(w) {
    setSelected((prev) => {
      const has = prev.includes(w);
      if (has) return prev.filter((x) => x !== w);
      return [...prev, w];
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden">
        <div className="px-4 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <div className="text-[15px] font-extrabold text-[#111827]">
            Wilayas de passage
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#E5E7EB] grid place-items-center text-[#111827]"
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <div className="px-4 py-4 space-y-3">
          <div className="h-12 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center overflow-hidden">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 h-full px-4 text-[14px] outline-none placeholder:text-[#9CA3AF]"
              placeholder="Tapez pour filtrer..."
            />
            <div className="h-full w-12 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30]">
              <span className="text-[18px]">🔎</span>
            </div>
          </div>

          {selected.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selected.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => toggle(w)}
                  className="px-3 py-1 rounded-full bg-[#FFF1F0] text-[#111827] text-[12px] font-bold border border-[#FFD3CF]"
                  title="Cliquer pour retirer"
                >
                  {w} <span className="ml-1 text-[#FF3B30]">×</span>
                </button>
              ))}
            </div>
          )}

          <div className="max-h-72 overflow-auto rounded-[12px] border border-[#E5E7EB]">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-[13px] text-[#6B7280]">
                Aucun résultat
              </div>
            ) : (
              filtered.map((w) => {
                const checked = selected.includes(w);
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => toggle(w)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#F9FAFB]"
                  >
                    <span className="text-[14px] font-semibold text-[#111827]">
                      {w}
                    </span>
                    <span
                      className={[
                        "w-5 h-5 rounded border grid place-items-center text-[12px] font-extrabold",
                        checked
                          ? "bg-[#FF3B30] border-[#FF3B30] text-white"
                          : "bg-white border-[#D1D5DB] text-transparent",
                      ].join(" ")}
                    >
                      ✓
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-[14px] bg-[#111827] text-white font-extrabold"
          >
            Valider ({selected.length})
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CreateOfferShipper() {
  const inputId = useId();

  // required fields state
  const [depart, setDepart] = useState("");
  const [destination, setDestination] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");

  // modal multi-select
  const [passageOpen, setPassageOpen] = useState(false);
  const [passageWilayas, setPassageWilayas] = useState([]);

  // vehicle type
  const [vehicleType, setVehicleType] = useState("small");

  // space + volume
  const [spaceKg, setSpaceKg] = useState("");
  const [volumeM3, setVolumeM3] = useState("");

  const [photos, setPhotos] = useState([]); // removed default image

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const vehicleOptions = useMemo(
    () => [
      { key: "small", label: "Small" },
      { key: "medium", label: "Medium" },
      { key: "large", label: "Large" },
    ],
    []
  );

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

  const isValid = useMemo(() => {
    const hasPhoto = photos.length > 0;
    const hasPassage = passageWilayas.length > 0;

    const kg = Number(spaceKg);
    const m3 = Number(volumeM3);

    const hasKg = spaceKg !== "" && Number.isFinite(kg) && kg >= 0;
    const hasM3 = volumeM3 !== "" && Number.isFinite(m3) && m3 >= 0;

    return (
      depart.trim() &&
      destination.trim() &&
      vehicleType &&
      phone.trim() &&
      note.trim() &&
      hasPassage &&
      hasPhoto &&
      hasKg &&
      hasM3 &&
      depart !== destination
    );
  }, [
    depart,
    destination,
    vehicleType,
    phone,
    note,
    passageWilayas,
    photos,
    spaceKg,
    volumeM3,
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const image = photos?.[0]?.url || null;

      await postsAPI.createShipperPost({
        origin_wilaya: depart,
        destination,
        wilaya_passage: passageWilayas,
        type: vehicleType,
        weight: spaceKg,
        volume: volumeM3,
        phone,
        description: note,
        image,
      });

      window.location.href = "/CreateOfferShipper/Confirmation";
    } catch (err) {
      setSubmitError(err?.message || "Failed to publish.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-white">
      {/* Header */}
      <header className="px-4 pt-4 pb-4 border-b border-[#E5E7EB] bg-white">
        <div className="flex items-center gap-3">
          <Link
            href="/ShipperHome"
            className="text-[#111827] text-[22px] leading-none"
            aria-label="Retour"
          >
            ←
          </Link>

          <h1 className="flex-1 text-center text-[17px] font-extrabold text-[#111827] pr-6">
            Créer une offre
          </h1>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <section className="px-4 py-6 space-y-5">
          <SearchSelect
            label="Point de départ"
            placeholder="Choisissez une wilaya..."
            icon="📍"
            value={depart}
            onChange={setDepart}
            options={WILAYAS}
          />

          <SearchSelect
            label="Destination"
            placeholder="Choisissez une wilaya..."
            icon="🚩"
            value={destination}
            onChange={setDestination}
            options={WILAYAS}
          />

          {/* Wilayas de passage (multi select modal) */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
              Wilayas de passage
            </label>

            <button
              type="button"
              onClick={() => setPassageOpen(true)}
              className="w-full rounded-[14px] border-2 border-dashed border-[#D1D5DB] bg-white px-4 py-4 flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-full bg-[#FFE8E6] grid place-items-center text-[#FF3B30]">
                <span className="text-[22px] leading-none">＋</span>
              </div>

              <div className="text-left flex-1">
                <div className="text-[14px] font-extrabold text-[#111827]">
                  Ajouter des points de passage
                </div>
                <div className="text-[12px] text-[#9CA3AF]">
                  {passageWilayas.length === 0
                    ? "Optimisez votre trajet avec des arrêts"
                    : `${passageWilayas.length} sélectionnée(s)`}
                </div>
              </div>
            </button>

            {passageWilayas.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {passageWilayas.map((w) => (
                  <span
                    key={w}
                    className="px-3 py-1 rounded-full bg-[#F9FAFB] border border-[#E5E7EB] text-[12px] font-bold text-[#111827]"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}
          </div>

          <PassageModal
            open={passageOpen}
            onClose={() => setPassageOpen(false)}
            allWilayas={WILAYAS}
            selected={passageWilayas}
            setSelected={setPassageWilayas}
          />

          {/* Type de véhicule */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-3">
              Type de véhicule
            </label>

            <div className="grid grid-cols-3 gap-3">
              {vehicleOptions.map((opt) => {
                const selected = vehicleType === opt.key;

                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setVehicleType(opt.key)}
                    aria-pressed={selected}
                    className={[
                      "h-[86px] rounded-[14px] border flex flex-col items-center justify-center transition",
                      selected
                        ? "border-2 border-[#FF3B30] bg-[#FFF1F0]"
                        : "border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB]",
                    ].join(" ")}
                  >
                    <div
                      className={[
                        "text-[22px]",
                        selected ? "text-[#FF3B30]" : "",
                      ].join(" ")}
                    >
                      {opt.icon}
                    </div>
                    <div className="mt-1 text-[12px] font-extrabold text-[#111827]">
                      {opt.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Espace disponible (Kg) - regular input */}
          <div className="space-y-3">
            <div>
              <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
                Espace disponible (Kg)
              </label>
              <div className="h-12 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center overflow-hidden">
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={spaceKg}
                  onChange={(e) => setSpaceKg(e.target.value)}
                  className="flex-1 h-full px-4 text-[14px] outline-none placeholder:text-[#9CA3AF]"
                  placeholder="Ex: 250"
                  inputMode="numeric"
                />
                <div className="h-full px-4 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30] font-extrabold">
                  kg
                </div>
              </div>
            </div>

            {/* Volume disponible (m3) */}
            <div>
              <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
                Volume disponible (m³)
              </label>
              <div className="h-12 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center overflow-hidden">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={volumeM3}
                  onChange={(e) => setVolumeM3(e.target.value)}
                  className="flex-1 h-full px-4 text-[14px] outline-none placeholder:text-[#9CA3AF]"
                  placeholder="Ex: 1.5"
                  inputMode="decimal"
                />
                <div className="h-full px-4 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30] font-extrabold">
                  m³
                </div>
              </div>
            </div>
          </div>

          {/* Numéro de téléphone */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
              Numéro de téléphone
            </label>

            <div className="h-12 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center overflow-hidden">
              <div className="h-full px-3 flex items-center text-[13px] font-bold text-[#374151] border-r border-[#E5E7EB]">
                +213
              </div>

              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="flex-1 h-full px-3 text-[14px] outline-none placeholder:text-[#9CA3AF]"
                placeholder="05 55 55 55 55"
                inputMode="tel"
              />

              <div className="h-full w-12 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30]">
                <span className="text-[18px]">📞</span>
              </div>
            </div>
          </div>

          {/* Note / description */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-2">
              Note ou description
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full h-28 rounded-[12px] border border-[#E5E7EB] bg-white px-4 py-3 text-[14px] outline-none placeholder:text-[#9CA3AF] resize-none"
              placeholder="Détails supplémentaires..."
            />
          </div>

          {/* Photos */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#111827] mb-3">
              Photos du véhicule / espace
            </label>

            <div className="flex items-start gap-3 flex-wrap">
              <input
                id={inputId}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => onAddPhotos(e.target.files)}
              />

              <label
                htmlFor={inputId}
                className="cursor-pointer w-[92px] h-[92px] rounded-[16px] border-2 border-dashed border-[#D1D5DB] bg-white grid place-items-center text-[#9CA3AF]"
                aria-label="Ajouter une photo"
                title="Ajouter une photo"
              >
                <span className="text-[22px]">📷</span>
              </label>

              {photos.map((p) => (
                <div key={p.id} className="relative">
                  <img
                    src={p.url}
                    alt="vehicule"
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

            {!isValid && (
              <div className="mt-3 text-[12px] text-[#6B7280]">
                Remplis tous les champs (et choisis au moins 1 point de passage)
                pour publier.
                {depart && destination && depart === destination ? (
                  <span className="block text-[#FF3B30] font-bold mt-1">
                    Point de départ et destination doivent être différents.
                  </span>
                ) : null}
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="pt-2 pb-6">
            <button
              type="submit"
              disabled={!isValid || isSubmitting}
              className={[
                "w-full h-14 rounded-[16px] text-white text-[15px] font-extrabold flex items-center justify-center",
                isValid && !isSubmitting
                  ? "bg-[#FF0000] shadow-[0_12px_24px_rgba(255,0,0,0.22)]"
                  : "bg-[#FCA5A5] cursor-not-allowed shadow-none",
              ].join(" ")}
            >
              {isSubmitting ? "Publishing..." : "Publier l'offre"}
            </button>

            {submitError && (
              <div className="mt-3 text-[12px] text-[#FF3B30] font-bold">
                {submitError}
              </div>
            )}
          </div>
        </section>
      </form>
    </main>
  );
}
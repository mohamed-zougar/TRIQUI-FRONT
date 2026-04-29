"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authAPI, postsAPI } from "@/lib/api";

const WILAYAS = Array.from(
  new Set([
    "Adrar",
    "Aïn Defla",
    "Aïn Témouchent",
    "Alger",
    "Annaba",
    "Batna",
    "Béchar",
    "Blida",
    "Bordj Bou Arreridj",
    "Bouira",
    "Boumerdès",
    "Chlef",
    "Constantine",
    "Djelfa",
    "El Bayadh",
    "El Oued",
    "El Tarf",
    "Ghardaia",
    "Guelma",
    "Illizi",
    "Jijel",
    "Khenchela",
    "Laghouat",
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
    "Skikda",
    "Souk Ahras",
    "Tamanrasset",
    "Tébessa",
    "Tiaret",
    "Tindouf",
    "Tipasa",
    "Tissemsilt",
    "Tizi Ouzou",
  ])
).sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" }));

const TRUCK_TYPES = [
  { id: "small", label: "Small Van", icon: "🚐", capacity: "1-3 m³" },
  { id: "medium", label: "Medium Van", icon: "🚚", capacity: "4-8 m³" },
  { id: "large", label: "Large Van", icon: "🚛", capacity: "9-15 m³" },
];

function normalize(s) {
  return (s ?? "")
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/* ── Single-value SearchSelect (for wilayaFrom / wilayaTo) ── */
function SearchSelect({ label, placeholder, value, onChange, options }) {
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
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, []);

  return (
    <div ref={wrapRef} className="relative mb-6">
      <label className="block text-[13px] font-bold text-[#6B7280] mb-2 uppercase tracking-wide">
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
          className="flex-1 h-full px-4 text-[14px] outline-none placeholder:text-[#9CA3AF] text-[#2B3445]"
          placeholder={placeholder || "Toutes les wilayas"}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setQuery("");
              setOpen(false);
            }}
            className="h-full w-10 grid place-items-center text-[#9CA3AF] hover:text-[#FF3B30] border-l border-[#E5E7EB]"
          >
            ×
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="h-full w-10 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30] text-[16px]"
        >
          ⌄
        </button>
      </div>

      {open && (
        <div className="absolute z-30 mt-1 w-full rounded-[12px] border border-[#E5E7EB] bg-white shadow-lg overflow-hidden">
          <div className="max-h-52 overflow-auto">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
                setQuery("");
              }}
              className="w-full px-4 py-3 text-left text-[14px] text-[#9CA3AF] hover:bg-[#F9FAFB]"
            >
              Toutes les wilayas
            </button>

            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-[13px] text-[#6B7280]">
                Aucun résultat
              </div>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={[
                    "w-full px-4 py-3 text-left text-[14px] hover:bg-[#F9FAFB] transition flex items-center justify-between",
                    opt === value ? "bg-[#FFF1F0]" : "",
                  ].join(" ")}
                >
                  <span className="font-semibold text-[#111827]">{opt}</span>
                  {opt === value && (
                    <span className="text-[#FF3B30] font-bold">✓</span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Multi-value SearchSelect (for wilayasPassage) ── */
function MultiSearchSelect({ label, placeholder, value, onChange, options }) {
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
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, []);

  function toggle(opt) {
    const has = value.includes(opt);
    onChange(has ? value.filter((x) => x !== opt) : [...value, opt]);
  }

  return (
    <div ref={wrapRef} className="relative mb-6">
      <label className="block text-[13px] font-bold text-[#6B7280] mb-2 uppercase tracking-wide">
        {label}
      </label>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {value.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => toggle(w)}
              className="px-3 py-1 rounded-full bg-[#FFF1F0] text-[#111827] text-[12px] font-bold border border-[#FFD3CF]"
            >
              {w} <span className="ml-1 text-[#FF3B30]">×</span>
            </button>
          ))}
        </div>
      )}

      <div className="h-12 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center overflow-hidden">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="flex-1 h-full px-4 text-[14px] outline-none placeholder:text-[#9CA3AF] text-[#2B3445]"
          placeholder={
            value.length > 0 ? `${value.length} sélectionnée(s)` : placeholder
          }
        />
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="h-full w-10 grid place-items-center text-[#9CA3AF] hover:text-[#FF3B30] border-l border-[#E5E7EB] text-[14px]"
          >
            ×
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="h-full w-10 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30] text-[16px]"
        >
          ⌄
        </button>
      </div>

      {open && (
        <div className="absolute z-30 mt-1 w-full rounded-[12px] border border-[#E5E7EB] bg-white shadow-lg overflow-hidden">
          <div className="max-h-52 overflow-auto">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-[13px] text-[#6B7280]">
                Aucun résultat
              </div>
            ) : (
              filtered.map((opt) => {
                const checked = value.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggle(opt)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#F9FAFB] transition"
                  >
                    <span className="text-[14px] font-semibold text-[#111827]">
                      {opt}
                    </span>
                    <span
                      className={[
                        "w-5 h-5 rounded border grid place-items-center text-[12px] font-extrabold shrink-0",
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
          <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between">
            {value.length > 0 ? (
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-[12px] font-extrabold text-[#FF3B30]"
              >
                Tout effacer
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setQuery("");
              }}
              className="text-[12px] font-extrabold text-[#111827] px-4 py-1 rounded-full border border-[#E5E7EB]"
            >
              Valider ({value.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ text, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="px-3 py-1 rounded-full bg-[#FFF1F0] text-[#111827] text-[12px] font-bold border border-[#FFD3CF]"
    >
      {text} <span className="ml-1 text-[#FF3B30]">×</span>
    </button>
  );
}

// ---- helper: convert DB post -> UI offer ----
function mapDbPostToOffer(post) {
  const passages =
    Array.isArray(post?.wilaya_passage)
      ? post.wilaya_passage
      : typeof post?.wilaya_passage === "string" && post.wilaya_passage.length > 0
        ? post.wilaya_passage.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

  return {
    id: post?.id,
    typeId: post?.type || "", // used for filtering (small/medium/large)
    truckType: post?.type || "Shipper",
    badge: "LIVE",
    badgeColor: "bg-[#E8F0FF] text-[#5B86FF]",
    capacity: post?.volume != null ? `${post.volume} m³` : "—",
    capacityKg: post?.weight != null ? Number(post.weight) : 0,
    from: post?.origin_wilaya || "",
    fromFull: post?.origin_wilaya || "",
    to: post?.destination || "",
    toFull: post?.destination || "",
    passages,
    shipper:
      post?.users?.first_name
        ? `${post.users.first_name} ${post.users.last_name || ""}`.trim()
        : post?.users?.company_name || "Shipper",
    image:
      post?.image ||
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop",
    note: post?.description || "",
    publishTime: post?.created_at
      ? new Date(post.created_at).toLocaleString()
      : "",
    shipper_note: "SHIPPER'S NOTE",
  };
}

export default function ShipperHome() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [filters, setFilters] = useState({
    wilayaFrom: "",
    wilayaTo: "",
    truckTypes: [],
    minCapacityKg: 0,
    maxCapacityKg: 5000,
    minCapacityM3: 0,
    maxCapacityM3: 20,
    wilayasPassage: [],
    publishTime: "",
  });

  const [me, setMe] = useState(null);

  // ✅ NEW: posts from DB
  const [offers, setOffers] = useState([]);
  const [loadingOffers, setLoadingOffers] = useState(true);
  const [offersError, setOffersError] = useState("");

  useEffect(() => {
    const token = authAPI.getToken();
    const user = authAPI.getUser();
    if (!token || !user) {
      router.replace("/login");
      return;
    }
    setMe(user);
  }, [router]);

  // ✅ NEW: load from backend (DB)
  useEffect(() => {
    const run = async () => {
      try {
        setOffersError("");
        setLoadingOffers(true);

        const posts = await postsAPI.listShipperPosts(); // GET /api/posts/shipper
        const mapped = (posts || []).map(mapDbPostToOffer);

        setOffers(mapped);
      } catch (e) {
        setOffersError(e?.message || "Failed to load posts from backend.");
        setOffers([]);
      } finally {
        setLoadingOffers(false);
      }
    };

    run();
  }, []);

  const myDisplayName = useMemo(() => me?.firstName || "User", [me]);
  const myProfilePicture = useMemo(
    () =>
      me?.profilePictureUrl ||
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop",
    [me]
  );

  const toggleTruckType = (id) => {
    setFilters((prev) => ({
      ...prev,
      truckTypes: prev.truckTypes.includes(id)
        ? prev.truckTypes.filter((x) => x !== id)
        : [...prev.truckTypes, id],
    }));
  };

  const filteredOffers = offers.filter((offer) => {
    const q = searchQuery.toLowerCase();

    const matchesSearch =
      (offer.shipper || "").toLowerCase().includes(q) ||
      (offer.truckType || "").toLowerCase().includes(q) ||
      (offer.fromFull || "").toLowerCase().includes(q) ||
      (offer.toFull || "").toLowerCase().includes(q);

    const matchesWilayaFrom =
      !filters.wilayaFrom || offer.from === filters.wilayaFrom;
    const matchesWilayaTo = !filters.wilayaTo || offer.to === filters.wilayaTo;

    const matchesTruckType =
      filters.truckTypes.length === 0 || filters.truckTypes.includes(offer.typeId);

    const matchesCapacityKg =
      (offer.capacityKg || 0) >= filters.minCapacityKg &&
      (offer.capacityKg || 0) <= filters.maxCapacityKg;

    const offerM3 = parseFloat((offer.capacity || "").toString()) || 0;
    const matchesCapacityM3 =
      offerM3 >= filters.minCapacityM3 && offerM3 <= filters.maxCapacityM3;

    const matchesPassages =
      filters.wilayasPassage.length === 0 ||
      filters.wilayasPassage.some((w) => (offer.passages || []).includes(w));

    return (
      matchesSearch &&
      matchesWilayaFrom &&
      matchesWilayaTo &&
      matchesTruckType &&
      matchesCapacityKg &&
      matchesCapacityM3 &&
      matchesPassages
    );
  });

  const resetFilters = () => {
    setFilters({
      wilayaFrom: "",
      wilayaTo: "",
      truckTypes: [],
      minCapacityKg: 0,
      maxCapacityKg: 5000,
      minCapacityM3: 0,
      maxCapacityM3: 20,
      wilayasPassage: [],
      publishTime: "",
    });
    setSearchQuery("");
  };

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6] pb-24">
      {/* Header */}
      <section className="bg-[#FF3B30] rounded-b-[36px] px-4 pt-3 pb-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/85 text-[13px] mb-1">Welcome back,</p>
            <h1 className="text-white text-[34px] font-extrabold leading-none">
              {myDisplayName}
            </h1>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <button className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-white text-[18px]">
              ☾
            </button>

            <button
              type="button"
              onClick={() => router.push("/Profile")}
              className="rounded-full"
              aria-label="Open profile"
              title="Profile"
            >
              <img
                src={myProfilePicture}
                alt="profile"
                className="w-11 h-11 rounded-full object-cover border-2 border-white/30"
              />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-6 bg-white rounded-[18px] h-14 px-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3 text-[#9CA3AF] min-w-0 flex-1">
            <span className="text-[18px]">🔍</span>
            <input
              type="text"
              placeholder="Where to? / Find a delivery"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-[15px] placeholder-[#9CA3AF] text-[#2B3445]"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-[#FF3B30] text-[18px]"
          >
            ⇅
          </button>
        </div>
      </section>

      {/* Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end">
          <div className="w-full bg-white rounded-t-[28px] p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[20px] font-extrabold text-[#1F2937]">
                Advanced Filters
              </h2>
              <button
                onClick={() => setShowFilters(false)}
                className="text-[24px] text-[#9CA3AF]"
              >
                ✕
              </button>
            </div>

            <SearchSelect
              label="Departure Wilaya"
              placeholder="All Wilayas"
              value={filters.wilayaFrom}
              onChange={(v) => setFilters({ ...filters, wilayaFrom: v })}
              options={WILAYAS}
            />

            <SearchSelect
              label="Destination Wilaya"
              placeholder="All Wilayas"
              value={filters.wilayaTo}
              onChange={(v) => setFilters({ ...filters, wilayaTo: v })}
              options={WILAYAS}
            />

            {/* Truck Type multi */}
            <div className="mb-6">
              <label className="block text-[13px] font-bold text-[#6B7280] mb-3 uppercase tracking-wide">
                Truck Type (Multi)
              </label>

              {filters.truckTypes.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {filters.truckTypes.map((id) => {
                    const t = TRUCK_TYPES.find((x) => x.id === id);
                    return (
                      <Chip
                        key={id}
                        text={t ? t.label : id}
                        onRemove={() => toggleTruckType(id)}
                      />
                    );
                  })}
                </div>
              )}

              <div className="space-y-2">
                {TRUCK_TYPES.map((truck) => {
                  const active = filters.truckTypes.includes(truck.id);
                  return (
                    <button
                      key={truck.id}
                      type="button"
                      onClick={() => toggleTruckType(truck.id)}
                      className={`w-full px-4 py-3 rounded-[12px] text-left flex items-center justify-between gap-3 transition ${
                        active
                          ? "bg-[#FF3B30] text-white"
                          : "bg-[#E5E7EB] text-[#6B7280] hover:bg-[#D1D5DB]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[18px]">{truck.icon}</span>
                        <div>
                          <div className="text-[14px] font-semibold">
                            {truck.label}
                          </div>
                          <div className="text-[11px] opacity-80">
                            {truck.capacity}
                          </div>
                        </div>
                      </div>

                      <span
                        className={[
                          "w-5 h-5 rounded border grid place-items-center text-[12px] font-extrabold shrink-0",
                          active
                            ? "bg-white/20 border-white text-white"
                            : "bg-white border-[#D1D5DB] text-transparent",
                        ].join(" ")}
                      >
                        ✓
                      </span>
                    </button>
                  );
                })}
              </div>

              {filters.truckTypes.length > 0 && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setFilters((p) => ({ ...p, truckTypes: [] }))}
                    className="text-[12px] font-extrabold text-[#FF3B30]"
                  >
                    Clear truck types
                  </button>
                </div>
              )}
            </div>

            {/* Capacity KG */}
            <div className="mb-6">
              <label className="block text-[13px] font-bold text-[#6B7280] mb-2 uppercase tracking-wide">
                Capacity (kg): {filters.minCapacityKg}kg -{" "}
                {filters.maxCapacityKg}kg
              </label>
              <div className="flex gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minCapacityKg}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      minCapacityKg: parseInt(e.target.value) || 0,
                    })
                  }
                  className="flex-1 px-4 py-3 rounded-[12px] border border-[#E5E7EB] text-[14px]"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxCapacityKg}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      maxCapacityKg: parseInt(e.target.value) || 5000,
                    })
                  }
                  className="flex-1 px-4 py-3 rounded-[12px] border border-[#E5E7EB] text-[14px]"
                />
              </div>
            </div>

            {/* Capacity M3 */}
            <div className="mb-6">
              <label className="block text-[13px] font-bold text-[#6B7280] mb-2 uppercase tracking-wide">
                Capacity (m³): {filters.minCapacityM3}m³ -{" "}
                {filters.maxCapacityM3}m³
              </label>
              <div className="flex gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  step="0.5"
                  value={filters.minCapacityM3}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      minCapacityM3: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="flex-1 px-4 py-3 rounded-[12px] border border-[#E5E7EB] text-[14px]"
                />
                <input
                  type="number"
                  placeholder="Max"
                  step="0.5"
                  value={filters.maxCapacityM3}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      maxCapacityM3: parseFloat(e.target.value) || 20,
                    })
                  }
                  className="flex-1 px-4 py-3 rounded-[12px] border border-[#E5E7EB] text-[14px]"
                />
              </div>
            </div>

            <MultiSearchSelect
              label="Passing Through Wilayas"
              placeholder="Tapez ou sélectionnez..."
              value={filters.wilayasPassage}
              onChange={(v) => setFilters((p) => ({ ...p, wilayasPassage: v }))}
              options={WILAYAS}
            />

            <div className="flex gap-3 pt-6 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 h-12 rounded-[14px] bg-[#E5E7EB] text-[#6B7280] text-[14px] font-bold"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="flex-1 h-12 rounded-[14px] bg-[#FF3B30] text-white text-[14px] font-bold"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offers list */}
      <section className="px-4 pt-4">
        <div className="bg-[#E9EAEC] rounded-[16px] p-1 flex items-center">
          <button
            onClick={() => router.push("/ClientHome")}
            className="flex-1 h-11 rounded-[12px] text-[#6B7280] font-medium text-[14px] hover:bg-[#F5F5F5] transition"
          >
            Client Requests
          </button>
          <button className="flex-1 h-11 rounded-[12px] bg-[#F5F5F5] text-[#FF3B30] font-semibold text-[14px] shadow-sm">
            Active Shippers
          </button>
        </div>

        <h2 className="mt-5 text-[17px] font-extrabold text-[#1F2937]">
          Nearby Offers{" "}
          {!loadingOffers && filteredOffers.length > 0 && `(${filteredOffers.length})`}
        </h2>

        {loadingOffers && (
          <div className="mt-4 bg-white rounded-[22px] px-4 py-6 shadow-sm">
            <p className="text-[14px] text-[#6B7280]">Loading offers from DB...</p>
          </div>
        )}

        {!loadingOffers && offersError && (
          <div className="mt-4 bg-white rounded-[22px] px-4 py-6 shadow-sm">
            <p className="text-[14px] text-red-600">{offersError}</p>
            <p className="text-[12px] text-[#6B7280] mt-2">
              Vérifie que le backend tourne sur <b>http://localhost:5000</b> et que l’endpoint{" "}
              <b>/api/posts/shipper</b> renvoie des posts.
            </p>
          </div>
        )}

        {!loadingOffers && !offersError && (
          <div className="mt-4 space-y-4">
            {filteredOffers.length > 0 ? (
              filteredOffers.map((offer) => (
                <article
                  key={offer.id}
                  className="bg-white rounded-[22px] px-4 py-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-[18px]">🚚</span>
                          <h3 className="text-[16px] font-extrabold text-[#2B3445]">
                            {offer.truckType}
                          </h3>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${offer.badgeColor}`}
                        >
                          {offer.badge}
                        </span>
                      </div>

                      <p className="text-[11px] text-[#9CA3AF] mt-1">
                        Available: {offer.capacity}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-3 text-[14px] font-semibold text-[#4B5563]">
                      <span className="w-2 h-2 rounded-full bg-[#FF3B30] shrink-0" />
                      <span>{offer.fromFull}</span>
                    </div>

                    <div className="flex items-center gap-3 text-[14px] font-semibold text-[#4B5563]">
                      <span className="w-2 h-2 rounded-full border-2 border-[#FF3B30] shrink-0" />
                      <span>{offer.toFull}</span>
                    </div>

                    {offer.passages?.length > 0 && (
                      <div className="flex items-start gap-3 text-[13px] text-[#6B7280]">
                        <span className="mt-1">📍</span>
                        <span>
                          Passing through: {offer.passages.join(", ")}
                        </span>
                      </div>
                    )}
                  </div>

                  {offer.note && (
                    <div className="mt-4 rounded-[14px] bg-[#F7F8FB] px-4 py-3">
                      <p className="text-[10px] font-bold text-[#B0B7C3] uppercase tracking-wide">
                        {offer.shipper_note}
                      </p>
                      <p className="text-[12px] italic text-[#6B7280] mt-2 leading-5">
                        {offer.note}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="text-[11px] text-[#9CA3AF] font-medium">
                      ⏱ {offer.publishTime}
                    </div>

                    <button
                      onClick={() =>
                        router.push(`/ShipperHome/Details?id=${offer.id}`)
                      }
                      className="h-11 px-6 rounded-[14px] bg-[#FF3B30] text-white text-[14px] font-bold shadow-sm hover:bg-[#E63A2F] transition"
                    >
                      Details
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-[#9CA3AF] text-[16px]">
                  No offers match your filters
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-[#E5E7EB] h-20 px-5 flex items-center justify-between z-10">
        <button className="flex flex-col items-center gap-1 text-[#FF3B30] min-w-[56px]">
          <span className="text-[18px]">⌂</span>
          <span className="text-[10px] font-bold tracking-wide">HOME</span>
        </button>

        <button
          onClick={() => setShowCreateModal(true)}
          className="w-16 h-16 rounded-full bg-[#FF3B30] text-white text-[36px] shadow-[0_12px_24px_rgba(255,59,48,0.35)] flex items-center justify-center hover:scale-110 transition"
        >
          +
        </button>

        <button
          onClick={() => router.push("/MyOffers/Shipper")}
          className="flex flex-col items-center gap-1 text-[#94A3B8] min-w-[56px] hover:text-[#6B7280] transition"
        >
          <span className="text-[18px]">📋</span>
          <span className="text-[10px] font-medium tracking-wide">MY OFFERS</span>
        </button>
      </nav>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="w-full bg-white rounded-t-[28px] p-6 max-w-md mx-auto">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[24px] font-extrabold text-[#1F2937]">
                Create New
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[24px] text-[#9CA3AF]"
              >
                ✕
              </button>
            </div>

            <p className="text-[14px] text-[#9CA3AF] mb-6">
              What would you like to do today?
            </p>

            <button
              onClick={() => {
                setShowCreateModal(false);
                router.push("/CreateOfferClient");
              }}
              className="w-full flex items-center gap-4 px-4 py-4 mb-3 bg-white border border-[#E5E7EB] rounded-[16px] hover:bg-[#F9FAFB] transition group"
            >
              <div className="w-12 h-12 rounded-[10px] bg-[#FF3B30] flex items-center justify-center text-white text-[20px] shrink-0 group-hover:scale-110 transition">
                📦
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-[16px] font-extrabold text-[#1F2937]">
                  Send a Package
                </h3>
                <p className="text-[13px] text-[#6B7280]">
                  Ship items locally or abroad
                </p>
              </div>
              <span className="text-[20px] text-[#9CA3AF]">›</span>
            </button>

            <button
              onClick={() => {
                setShowCreateModal(false);
                router.push("/CreateOfferShipper");
              }}
              className="w-full flex items-center gap-4 px-4 py-4 bg-white border border-[#E5E7EB] rounded-[16px] hover:bg-[#F9FAFB] transition group"
            >
              <div className="w-12 h-12 rounded-[10px] bg-[#FF3B30] flex items-center justify-center text-white text-[20px] shrink-0 group-hover:scale-110 transition">
                🚚
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-[16px] font-extrabold text-[#1F2937]">
                  Offer a Trip
                </h3>
                <p className="text-[13px] text-[#6B7280]">
                  Earn money by delivering items
                </p>
              </div>
              <span className="text-[20px] text-[#9CA3AF]">›</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
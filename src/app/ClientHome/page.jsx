"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authAPI, postsAPI } from "@/lib/api";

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

const toKey = (s) => (s || "").trim().toLowerCase();
const displayWilaya = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

function weightToSize(weight) {
  const w = Number(weight || 0);
  if (w <= 20) return "small";
  if (w <= 80) return "medium";
  return "large";
}

function normalize(s) {
  return (s ?? "")
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Searchable select + clear */
function SearchSelect({
  label,
  placeholder,
  icon,
  value,
  onChange,
  options,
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

  const displayValue = open ? query : value;

  return (
    <div ref={wrapRef} className="relative">
      <label className="block text-[13px] font-bold text-[#6B7280] mb-2 uppercase tracking-wide">
        {label}
      </label>

      <div className="h-12 rounded-[12px] border border-[#E5E7EB] bg-white flex items-center overflow-hidden">
        <input
          value={displayValue}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          placeholder={placeholder}
          className="flex-1 h-full px-4 text-[14px] outline-none placeholder:text-[#9CA3AF] text-[#2B3445]"
        />

        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setQuery("");
              setOpen(false);
            }}
            className="h-full w-10 grid place-items-center text-[#9CA3AF]"
            aria-label="Effacer"
            title="Effacer"
          >
            ✕
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="h-full w-12 grid place-items-center border-l border-[#E5E7EB] text-[#FF3B30]"
          aria-label="Ouvrir la liste"
        >
          <span className="text-[18px]">{icon}</span>
        </button>
      </div>

      {open && (
        <div className="absolute z-50 mt-2 w-full rounded-[12px] border border-[#E5E7EB] bg-white shadow-lg overflow-hidden">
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

function FilterChip({ label, value, onClear }) {
  if (!value) return null;
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF1F0] text-[#111827] text-[12px] font-extrabold">
      <span className="whitespace-nowrap">
        {label}: {value}
      </span>
      <button
        type="button"
        onClick={onClear}
        className="w-5 h-5 rounded-full bg-white border border-[#E5E7EB] text-[#FF3B30] grid place-items-center"
        aria-label={`Enlever ${label}`}
        title="Enlever"
      >
        ×
      </button>
    </div>
  );
}

function sizeLabel(s) {
  if (s === "small") return "small";
  if (s === "medium") return "medium";
  if (s === "large") return "large";
  return String(s || "");
}

export default function ClientHome() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // CHANGED: size -> sizes (multi)
  const [filters, setFilters] = useState({
    wilayaFrom: "",
    wilayaTo: "",
    minWeight: 0,
    maxWeight: 1000,
    sizes: [], // ["small","medium","large"]
  });

  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [me, setMe] = useState(null);

  useEffect(() => {
    const token = authAPI.getToken();
    const user = authAPI.getUser();

    if (!token || !user) {
      router.replace("/login");
      return;
    }

    setMe(user);
  }, [router]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const data = await postsAPI.listClientPosts();
        if (!cancelled) setPosts(data || []);
      } catch (err) {
        if (!cancelled) setLoadError(err?.message || "Failed to load posts.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const requests = useMemo(() => {
    return (posts || []).map((p) => {
      const weight = Number(p.weight || 0);
      const user = p.users;

      const displayName = user
        ? user.account_type === "enterprise"
          ? user.company_name || `${user.first_name} ${user.last_name}`
          : `${user.first_name} ${user.last_name}`
        : "Client";

      return {
        id: p.id,
        name: displayName,
        badge: "NEW",
        badgeColor: "bg-[#E8F0FF] text-[#5B86FF]",
        cargo: `Package • ${weight} kg`,
        cargoType: "Package",
        weight,
        size: weightToSize(weight),
        from: displayWilaya(p.origin_wilaya),
        fromWilaya: toKey(p.origin_wilaya),
        to: displayWilaya(p.destination),
        toWilaya: toKey(p.destination),
        note: p.description ? `"${p.description}"` : "",
        time: p.created_at ? "Recently" : "—",
        image:
          user?.profile_picture_url ||
          "https://images.unsplash.com/photo-1520975958225-0b7bdfb5a5b1?q=80&w=300&auto=format&fit=crop",
      };
    });
  }, [posts]);

  const filteredRequests = requests.filter((request) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      request.name.toLowerCase().includes(q) ||
      request.cargoType.toLowerCase().includes(q);

    const matchesWilayaFrom =
      !filters.wilayaFrom || request.fromWilaya === toKey(filters.wilayaFrom);
    const matchesWilayaTo =
      !filters.wilayaTo || request.toWilaya === toKey(filters.wilayaTo);

    const matchesWeight =
      request.weight >= filters.minWeight &&
      request.weight <= filters.maxWeight;

    // CHANGED: multi sizes
    const matchesSize =
      !filters.sizes || filters.sizes.length === 0
        ? true
        : filters.sizes.includes(request.size);

    return (
      matchesSearch &&
      matchesWilayaFrom &&
      matchesWilayaTo &&
      matchesWeight &&
      matchesSize
    );
  });

  const resetFilters = () => {
    setFilters({
      wilayaFrom: "",
      wilayaTo: "",
      minWeight: 0,
      maxWeight: 1000,
      sizes: [],
    });
    setSearchQuery("");
  };

  const clearOneFilter = (key) => {
    setFilters((prev) => {
      if (key === "wilayaFrom") return { ...prev, wilayaFrom: "" };
      if (key === "wilayaTo") return { ...prev, wilayaTo: "" };
      if (key === "minWeight") return { ...prev, minWeight: 0 };
      if (key === "maxWeight") return { ...prev, maxWeight: 1000 };
      if (key === "sizes") return { ...prev, sizes: [] };
      return prev;
    });
  };

  const toggleSize = (size) => {
    setFilters((prev) => {
      const exists = prev.sizes.includes(size);
      return {
        ...prev,
        sizes: exists ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size],
      };
    });
  };

  const removeSize = (size) => {
    setFilters((prev) => ({
      ...prev,
      sizes: prev.sizes.filter((s) => s !== size),
    }));
  };

  const myDisplayName = useMemo(() => {
    if (!me) return "";
    return me.firstName || "User";
  }, [me]);

  const myProfilePicture = useMemo(() => {
    return (
      me?.profilePictureUrl ||
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop"
    );
  }, [me]);

  const hasActiveFilters =
    !!filters.wilayaFrom ||
    !!filters.wilayaTo ||
    filters.minWeight !== 0 ||
    filters.maxWeight !== 1000 ||
    (filters.sizes?.length ?? 0) > 0;

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6] pb-24">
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

        <div className="mt-6 bg-white rounded-[18px] h-14 px-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3 text-[#9CA3AF] min-w-0 flex-1">
            <span className="text-[18px]">🔍</span>
            <input
              type="text"
              placeholder="Where to? / Find a request"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-[15px] placeholder-[#9CA3AF] text-[#2B3445]"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-[#FF3B30] text-[18px] hover:scale-110 transition"
            aria-label="Open filters"
            title="Filters"
          >
            ⇅
          </button>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap gap-2">
            <FilterChip
              label="From"
              value={filters.wilayaFrom}
              onClear={() => clearOneFilter("wilayaFrom")}
            />
            <FilterChip
              label="To"
              value={filters.wilayaTo}
              onClear={() => clearOneFilter("wilayaTo")}
            />
            <FilterChip
              label="Min kg"
              value={filters.minWeight !== 0 ? String(filters.minWeight) : ""}
              onClear={() => clearOneFilter("minWeight")}
            />
            <FilterChip
              label="Max kg"
              value={filters.maxWeight !== 1000 ? String(filters.maxWeight) : ""}
              onClear={() => clearOneFilter("maxWeight")}
            />

            {/* NEW: one chip per selected size */}
            {(filters.sizes || []).map((s) => (
              <FilterChip
                key={s}
                label="Size"
                value={sizeLabel(s)}
                onClear={() => removeSize(s)}
              />
            ))}

            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto text-white/90 text-[12px] font-extrabold underline underline-offset-2"
            >
              Reset all
            </button>
          </div>
        )}
      </section>

      {showFilters && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end">
          <div className="w-full bg-white rounded-t-[28px] p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[20px] font-extrabold text-[#1F2937]">
                Filters
              </h2>
              <button
                onClick={() => setShowFilters(false)}
                className="text-[24px] text-[#9CA3AF]"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mb-6">
              <SearchSelect
                label="Wilaya (Departure)"
                placeholder="Type to search wilaya..."
                icon="📍"
                value={filters.wilayaFrom}
                onChange={(v) =>
                  setFilters((prev) => ({ ...prev, wilayaFrom: v }))
                }
                options={WILAYAS}
              />
            </div>

            <div className="mb-6">
              <SearchSelect
                label="Wilaya (Destination)"
                placeholder="Type to search wilaya..."
                icon="🚩"
                value={filters.wilayaTo}
                onChange={(v) =>
                  setFilters((prev) => ({ ...prev, wilayaTo: v }))
                }
                options={WILAYAS}
              />
            </div>

            <div className="mb-6">
              <label className="block text-[13px] font-bold text-[#6B7280] mb-2 uppercase tracking-wide">
                Weight (kg): {filters.minWeight}kg - {filters.maxWeight}kg
              </label>
              <div className="flex gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minWeight}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      minWeight: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="flex-1 px-4 py-3 rounded-[12px] border border-[#E5E7EB] text-[14px]"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxWeight}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      maxWeight: parseInt(e.target.value) || 1000,
                    }))
                  }
                  className="flex-1 px-4 py-3 rounded-[12px] border border-[#E5E7EB] text-[14px]"
                />
              </div>
            </div>

            {/* CHANGED: multi select sizes */}
            <div className="mb-6">
              <label className="block text-[13px] font-bold text-[#6B7280] mb-3 uppercase tracking-wide">
                Size (choose multiple)
              </label>
              <div className="flex gap-3">
                {["small", "medium", "large"].map((size) => {
                  const active = filters.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`flex-1 px-4 py-3 rounded-[12px] text-[14px] font-semibold capitalize transition ${
                        active
                          ? "bg-[#FF3B30] text-white"
                          : "bg-[#E5E7EB] text-[#6B7280] hover:bg-[#D1D5DB]"
                      }`}
                    >
                      {size}
                      {active ? <span className="ml-2 font-extrabold">✓</span> : null}
                    </button>
                  );
                })}
              </div>

              {(filters.sizes?.length ?? 0) > 0 && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => clearOneFilter("sizes")}
                    className="text-[12px] font-extrabold text-[#FF3B30]"
                  >
                    Clear sizes
                  </button>
                </div>
              )}
            </div>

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

      {/* --- le reste de ta page (list posts, modal create, nav) inchangé --- */}
      {/* Je le laisse identique à ton code original pour ne pas rallonger. */}
      {/* Remplace juste la partie "filters" + "chips" + "modal filters" par celle-ci. */}

      <section className="px-4 pt-4">
        <div className="bg-[#E9EAEC] rounded-[16px] p-1 flex items-center">
          <button className="flex-1 h-11 rounded-[12px] bg-[#F5F5F5] text-[#FF3B30] font-semibold text-[14px] shadow-sm">
            Client Requests
          </button>
          <button
            onClick={() => router.push("/ShipperHome")}
            className="flex-1 h-11 rounded-[12px] text-[#6B7280] font-medium text-[14px] hover:bg-[#F5F5F5] transition"
          >
            Active Shippers
          </button>
        </div>

        <h2 className="mt-5 text-[17px] font-extrabold text-[#1F2937]">
          New Requests{" "}
          {!isLoading && filteredRequests.length > 0 && `(${filteredRequests.length})`}
        </h2>

        {isLoading ? (
          <div className="py-10 text-center text-[#9CA3AF]">Loading posts...</div>
        ) : loadError ? (
          <div className="py-10 text-center">
            <p className="text-red-500 font-semibold">{loadError}</p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {filteredRequests.length > 0 ? (
              filteredRequests.map((request) => (
                <article
                  key={request.id}
                  className="bg-white rounded-[22px] px-4 py-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={request.image}
                        alt={request.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[17px] font-extrabold text-[#2B3445] leading-none">
                            {request.name}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${request.badgeColor}`}
                          >
                            {request.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9CA3AF] mt-1">
                          Cargo: {request.cargo}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3 text-[14px] font-semibold text-[#4B5563]">
                      <span className="w-2 h-2 rounded-full bg-[#FF3B30] shrink-0"></span>
                      <span>{request.from}</span>
                    </div>

                    <div className="flex items-center gap-3 text-[14px] font-semibold text-[#4B5563]">
                      <span className="w-2 h-2 rounded-full border-2 border-[#FF3B30] shrink-0"></span>
                      <span>{request.to}</span>
                    </div>
                  </div>

                  {request.note ? (
                    <div className="mt-4 rounded-[14px] bg-[#F7F8FB] px-4 py-3">
                      <p className="text-[10px] font-bold text-[#B0B7C3] uppercase tracking-wide">
                        Client&apos;S Note
                      </p>
                      <p className="text-[12px] italic text-[#6B7280] mt-2 leading-5">
                        {request.note}
                      </p>
                    </div>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="text-[11px] text-[#9CA3AF] font-medium">
                      ⏱ {request.time}
                    </div>

                    <button
                      onClick={() => router.push(`/ClientHome/Details?id=${request.id}`)}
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
                  No requests match your filters
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="w-full bg-white rounded-t-[28px] p-6 max-w-md mx-auto">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[24px] font-extrabold text-[#1F2937]">
                Create New
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[24px] text-[#9CA3AF] hover:text-[#6B7280]"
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
              <div className="w-12 h-12 rounded-[10px] bg-[#FF3B30] flex items-center justify-center text-white text-[20px] flex-shrink-0 group-hover:scale-110 transition">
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
              <div className="w-12 h-12 rounded-[10px] bg-[#FF3B30] flex items-center justify-center text-white text-[20px] flex-shrink-0 group-hover:scale-110 transition">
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
          onClick={() => router.push("/MyOffers/Client")}
          className="flex flex-col items-center gap-1 text-[#94A3B8] min-w-[56px] hover:text-[#6B7280] transition"
        >
          <span className="text-[18px]">📋</span>
          <span className="text-[10px] font-medium tracking-wide">
            MY OFFERS
          </span>
        </button>
      </nav>
    </main>
  );
}
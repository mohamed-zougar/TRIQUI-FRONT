"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { authAPI, postsAPI } from "@/lib/api";

const toKey = (s) => (s || "").trim().toLowerCase();
const displayWilaya = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

function getPostUserId(post) {
  // Supabase returns `user` as the foreign key field (likely a number/string).
  // But sometimes you might have an object. This handles both.
  if (!post) return null;
  if (post.user && typeof post.user === "object") return post.user.id ?? null;
  return post.user ?? null;
}

export default function MyOffersClient() {
  const router = useRouter();

  const [me, setMe] = useState(null);

  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [isDeletingId, setIsDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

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
        if (!cancelled) setLoadError(err?.message || "Failed to load offers.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const myClientOffers = useMemo(() => {
    if (!me) return [];
    const myId = me.id;

    return (posts || [])
      .filter((p) => String(getPostUserId(p)) === String(myId))
      .map((p) => {
        const weight = p.weight ?? "";
        const cargoType = "Package";

        return {
          id: p.id,
          cargoType,
          badge: "POSTED",
          badgeColor: "bg-[#E8F0FF] text-[#5B86FF]",
          price: "",
          cargo: `Package${weight ? ` • ${weight} kg` : ""}`,
          from: displayWilaya(p.origin_wilaya),
          to: displayWilaya(p.destination),
          note: p.description || "",
          time: p.created_at ? "Recently" : "—",
          image:
            me?.profilePictureUrl ||
            "https://images.unsplash.com/photo-1520975958225-0b7bdfb5a5b1?q=80&w=300&auto=format&fit=crop",
        };
      });
  }, [posts, me]);

  const handleDelete = async (id) => {
    if (!id) return;

    setDeleteError("");
    setIsDeletingId(id);

    try {
      await postsAPI.deleteClientPost(id);
      // remove from local list immediately
      setPosts((prev) => (prev || []).filter((p) => p.id !== id));
    } catch (err) {
      setDeleteError(err?.message || "Failed to delete.");
    } finally {
      setIsDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6] pb-24">
      {/* Header */}
      <section className="bg-white px-4 pt-4 pb-4 border-b-2 border-[#FF3B30]">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/ClientHome")}
            className="text-[#1F2937] text-[24px] leading-none"
          >
            ←
          </button>
          <h1 className="text-[#1F2937] text-[18px] font-extrabold leading-none">
            My Offers
          </h1>
          <div className="w-[24px]" />
        </div>

        {/* Tabs */}
        <div className="mt-4 bg-[#E9EAEC] rounded-[16px] p-1 flex items-center">
          <button className="flex-1 h-11 rounded-[12px] bg-[#F5F5F5] text-[#FF3B30] font-semibold text-[14px] shadow-sm">
            Client
          </button>
          <button
            onClick={() => router.push("/MyOffers/Shipper")}
            className="flex-1 h-11 rounded-[12px] text-[#6B7280] font-medium text-[14px] hover:bg-[#F5F5F5] transition"
          >
            Shipper
          </button>
        </div>
      </section>

      <section className="px-4 pt-5">
        <h2 className="text-[17px] font-extrabold text-[#1F2937]">
          Posted Requests ({myClientOffers.length})
        </h2>

        {deleteError ? (
          <div className="mt-3 text-[12px] font-bold text-[#FF3B30]">
            {deleteError}
          </div>
        ) : null}

        {isLoading ? (
          <div className="py-10 text-center text-[#9CA3AF]">Loading offers...</div>
        ) : loadError ? (
          <div className="py-10 text-center">
            <p className="text-red-500 font-semibold">{loadError}</p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {myClientOffers.length > 0 ? (
              myClientOffers.map((request) => (
                <article
                  key={request.id}
                  className="bg-white rounded-[22px] p-5 shadow-sm"
                >
                  {/* Top line */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={request.image}
                        alt="me"
                        className="w-11 h-11 rounded-full object-cover shrink-0"
                      />

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[16px] font-extrabold text-[#2B3445] leading-none">
                            {request.cargoType}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${request.badgeColor}`}
                          >
                            {request.badge}
                          </span>
                        </div>

                        <p className="text-[12px] text-[#9CA3AF] mt-1">
                          {request.cargo} {request.price ? `• ${request.price}` : ""}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Route */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3 text-[14px] font-semibold text-[#4B5563]">
                      <span className="w-2 h-2 rounded-full bg-[#FF3B30] shrink-0" />
                      <span className="truncate">{request.from}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[14px] font-semibold text-[#4B5563]">
                      <span className="w-2 h-2 rounded-full border-2 border-[#FF3B30] shrink-0" />
                      <span className="truncate">{request.to}</span>
                    </div>
                  </div>

                  {/* Note */}
                  {request.note ? (
                    <div className="mt-4 rounded-[14px] bg-[#F7F8FB] px-4 py-3">
                      <p className="text-[10px] font-bold text-[#B0B7C3] uppercase tracking-wide">
                        NOTE
                      </p>
                      <p className="text-[12px] italic text-[#6B7280] mt-2 leading-5">
                        {request.note}
                      </p>
                    </div>
                  ) : null}

                  {/* Footer row */}
                  <div className="mt-5 pt-4 border-t border-[#EEF0F4] flex items-center justify-between">
                    <button
                      onClick={() => router.push(`/ClientHome/Details?id=${request.id}`)}
                      className="text-[#FF3B30] text-[16px] font-extrabold hover:opacity-80 transition"
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => handleDelete(request.id)}
                      disabled={isDeletingId === request.id}
                      className="h-11 px-6 rounded-[14px] border border-[#FF3B30] text-[#FF3B30] text-[14px] font-bold hover:bg-[#FFF1F0] transition disabled:opacity-60 disabled:cursor-not-allowed"
                      aria-label={`Delete offer ${request.id}`}
                    >
                      {isDeletingId === request.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-[#9CA3AF] text-[16px]">
                  You don’t have any client offers.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-[#E5E7EB] h-20 px-5 flex items-center justify-between z-10">
        <button
          onClick={() => router.push("/ClientHome")}
          className="flex flex-col items-center gap-1 text-[#94A3B8] min-w-[56px] hover:text-[#6B7280] transition"
        >
          <span className="text-[18px]">⌂</span>
          <span className="text-[10px] font-medium tracking-wide">HOME</span>
        </button>

        <button
          onClick={() => router.push("/CreateOfferClient")}
          className="w-16 h-16 rounded-full bg-[#FF3B30] text-white text-[32px] shadow-[0_12px_24px_rgba(255,59,48,0.35)] flex items-center justify-center hover:scale-110 transition"
        >
          +
        </button>

        <button className="flex flex-col items-center gap-1 text-[#FF3B30] min-w-[56px]">
          <span className="text-[18px]">📋</span>
          <span className="text-[10px] font-bold tracking-wide">MY OFFERS</span>
        </button>
      </nav>
    </main>
  );
}
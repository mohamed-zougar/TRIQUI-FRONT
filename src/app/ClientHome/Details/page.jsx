"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { postsAPI } from "@/lib/api";

function ClientDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        setError("");
        setLoading(true);

        if (!id) {
          setError("Missing request id in URL. Example: /ClientHome/Details?id=1");
          return;
        }

        const data = await postsAPI.getClientPostById(id);
        setPost(data);
      } catch (e) {
        setError(e?.message || "Failed to load request details.");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [id]);

  const images = useMemo(() => {
    if (!post) return [];
    if (Array.isArray(post.images)) return post.images.filter(Boolean);
    if (post.image) return [post.image];
    return [];
  }, [post]);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const nextImage = () => setCurrentImageIndex((p) => (p === images.length - 1 ? 0 : p + 1));
  const prevImage = () => setCurrentImageIndex((p) => (p === 0 ? images.length - 1 : p - 1));

  const from = post?.origin_wilaya || "—";
  const to = post?.destination || "—";
  const weight = post?.weight ?? "—";
  const volume = post?.volume ?? "—";
  const phone = post?.phone || "—";
  const desc = post?.description || "";
  const dateText = post?.created_at ? new Date(post.created_at).toLocaleString() : "—";

  const clientName = post?.users
    ? post.users.account_type === "enterprise"
      ? post.users.company_name || `${post.users.first_name || ""} ${post.users.last_name || ""}`.trim()
      : `${post.users.first_name || ""} ${post.users.last_name || ""}`.trim()
    : "Client";

  return (
    <main className="min-h-screen w-full bg-[#F8FAFC] pb-12">
      {/* Header */}
      <section className="bg-white px-5 pt-12 pb-5 border-b border-[#E2E8F0] sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <button onClick={() => router.back()} className="w-10 h-10 rounded-full flex items-center justify-center border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]">
            ←
          </button>
          <h1 className="text-[#0F172A] text-lg font-extrabold">Request Details</h1>
          <div className="w-10" />
        </div>
      </section>

      <section className="px-5 pt-6 max-w-2xl mx-auto">
        {loading ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-[#E2E8F0] shadow-sm animate-pulse">
            <p className="text-slate-400 font-medium">Crunching requests data...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-[#E2E8F0] shadow-sm">
            <p className="text-red-500 font-semibold">{error}</p>
            <button onClick={() => router.back()} className="mt-4 px-6 py-2 rounded-xl bg-[#F1F5F9] text-[#64748B] font-bold">Back</button>
          </div>
        ) : !post ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-[#E2E8F0] shadow-sm">
            <p className="text-slate-400 font-medium">Request not found.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl overflow-hidden border border-[#E2E8F0] shadow-sm">
            {/* Intro */}
            <div className="p-6 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-[#FFF5F5] text-[#FF3B30] text-[10px] font-bold uppercase tracking-widest rounded-full">Client Request</span>
                <span className="text-slate-300">•</span>
                <span className="text-[12px] font-medium text-slate-500">{dateText}</span>
              </div>
              <h2 className="text-2xl font-black text-[#0F172A] leading-tight">
                {from} <span className="text-[#FF3B30] mx-1">→</span> {to}
              </h2>
              <div className="mt-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#F1F5F9] flex items-center justify-center text-lg font-bold text-[#FF3B30]">
                  {clientName[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Posted by</p>
                  <p className="text-sm font-bold text-[#0F172A]">{clientName}</p>
                </div>
              </div>
            </div>

            {/* Visuals */}
            {images.length > 0 ? (
              <div className="relative aspect-video w-full bg-slate-100 group">
                <img src={images[currentImageIndex]} alt="Cargo" className="w-full h-full object-cover" />
                {images.length > 1 && (
                  <>
                    <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center text-[#0F172A] font-bold opacity-0 group-hover:opacity-100 transition-opacity">‹</button>
                    <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center text-[#0F172A] font-bold opacity-0 group-hover:opacity-100 transition-opacity">›</button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {images.map((_, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === currentImageIndex ? "bg-[#FF3B30] w-4" : "bg-white/60"} transition-all`} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="aspect-[21/9] w-full bg-[#F8FAFC] flex items-center justify-center text-slate-300">
                <div className="text-center">
                  <p className="text-[32px]">📦</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest mt-2">No image provided</p>
                </div>
              </div>
            )}

            {/* Info Grid */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-[#F1F5F9]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Weight</p>
                  <p className="text-lg font-black text-[#0F172A]">{weight} kg</p>
                </div>
                <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-[#F1F5F9]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Volume</p>
                  <p className="text-lg font-black text-[#0F172A]">{volume} m³</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm flex items-center justify-center text-xl">📅</div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Publication Date</p>
                    <p className="text-sm font-bold text-[#0F172A]">{dateText}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm flex items-center justify-center text-xl">📞</div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Contact Number</p>
                    <p className="text-sm font-bold text-[#0F172A]">{phone}</p>
                  </div>
                  <a href={`tel:${phone}`} className="h-10 px-4 rounded-xl bg-[#22C55E] text-white flex items-center justify-center gap-2 text-[12px] font-bold shadow-lg shadow-green-500/20">
                    Call Now
                  </a>
                </div>

                {desc && (
                  <div className="bg-[#FFF5F5] p-5 rounded-2xl border border-[#FECDD3]">
                    <p className="text-[10px] font-bold text-[#FF3B30] uppercase tracking-widest mb-2">Description</p>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">{desc}</p>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-[#F1F5F9] flex gap-3">
                <button onClick={() => router.back()} className="flex-1 h-12 rounded-xl border border-[#E2E8F0] text-slate-500 font-bold text-sm">Close</button>
                <button onClick={() => window.open(`tel:${phone}`)} className="flex-[2] h-12 rounded-xl bg-[#0F172A] text-white font-bold text-sm shadow-xl shadow-slate-900/10">Make Offer</button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default function ClientDetails() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#FF3B30] border-t-transparent rounded-full"></div>
      </div>
    }>
      <ClientDetailsContent />
    </Suspense>
  );
}

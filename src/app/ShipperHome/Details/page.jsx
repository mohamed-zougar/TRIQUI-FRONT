"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { postsAPI } from "@/lib/api";

function ShipperDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        setError("");
        setLoading(true);
        if (!id) {
          setError("Missing offer id in URL.");
          return;
        }
        const post = await postsAPI.getShipperPostById(id);
        setOffer(post);
      } catch (e) {
        setError(e?.message || "Failed to load offer details.");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [id]);

  const images = useMemo(() => {
    if (!offer) return [];
    if (Array.isArray(offer.images)) return offer.images.filter(Boolean);
    if (offer.image) return [offer.image];
    return [];
  }, [offer]);

  const nextImage = () => setCurrentImageIndex((p) => (p === images.length - 1 ? 0 : p + 1));
  const prevImage = () => setCurrentImageIndex((p) => (p === 0 ? images.length - 1 : p - 1));

  const from = offer?.origin_wilaya || "—";
  const to = offer?.destination || "—";
  const vehicleType = offer?.type || "—";
  const phone = offer?.phone || "—";
  const weight = offer?.weight ?? "—";
  const volume = offer?.volume ?? "—";
  const passages = offer?.wilaya_passage || [];
  const dateText = offer?.created_at ? new Date(offer.created_at).toLocaleString() : "—";

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6]">
      <section className="bg-white px-4 pt-12 pb-4 border-b border-[#E5E7EB] sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <button onClick={() => router.back()} className="text-[#1F2937] text-2xl">←</button>
          <h1 className="text-[#1F2937] text-lg font-bold">Offer Details</h1>
          <div className="w-8" />
        </div>
      </section>

      <section className="px-4 pt-6 pb-8 max-w-2xl mx-auto">
        {loading && <div className="text-center p-10">Loading...</div>}
        {!loading && error && <div className="text-red-500 text-center p-10">{error}</div>}
        {!loading && !error && offer && (
          <div className="bg-white rounded-2xl p-6 shadow-sm space-y-6">
            <div className="border-b pb-4">
              <h2 className="text-xl font-bold text-[#1F2937]">{from} → {to}</h2>
              <p className="text-gray-500">{vehicleType}</p>
            </div>

            {images.length > 0 && (
              <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                <img src={images[currentImageIndex]} className="w-full h-full object-cover" />
                {images.length > 1 && (
                  <div className="absolute inset-0 flex items-center justify-between px-4">
                    <button onClick={prevImage} className="bg-white/80 p-2 rounded-full shadow">←</button>
                    <button onClick={nextImage} className="bg-white/80 p-2 rounded-full shadow">→</button>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400">Weight</p><p className="font-semibold">{weight} kg</p></div>
              <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400">Volume</p><p className="font-semibold">{volume} m³</p></div>
              <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400">Phone</p><p className="font-semibold text-blue-600 underline"><a href={`tel:${phone}`}>{phone}</a></p></div>
              <div className="p-3 bg-gray-50 rounded-lg"><p className="text-gray-400">Posted</p><p className="font-semibold">{dateText}</p></div>
            </div>

            {passages.length > 0 && (
              <div>
                <p className="text-gray-400 text-sm mb-2">Passing through</p>
                <div className="flex flex-wrap gap-2">
                  {passages.map((p, i) => <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold">{p}</span>)}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default function ShipperDetails() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
        <ShipperDetailsContent />
    </Suspense>
  );
}

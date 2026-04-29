"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ShipperDetails() {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // DonnÃ©es exemple - Ã€ remplacer par les donnÃ©es rÃ©elles
  const offer = {
    id: 1,
    name: "Ahmed Benali",
    vehicleType: "Large Van",
    from: "Alger",
    to: "Oran",
    date: "14:30 26 Dec 2026",
    phone: "+213 555 123 456",
    availableWeight: 800,
    availableVolume: "4.2 M",
    passages: ["BÃ©char", "Tiaret"],
    images: [
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=600&auto=format&fit=crop",
    ],
    description:
      "Going to Oran Tuesday. I have blankets and straps for fragile items. Can pick up along the highway. Professional and reliable driver with 10 years of experience.",
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) =>
      prev === offer.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? offer.images.length - 1 : prev - 1
    );
  };

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6]">
      {/* Header */}
      <section className="bg-white px-4 pt-4 pb-4 border-b-2 border-[#3B82F6]">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-[#1F2937] text-[24px] leading-none"
          >
            â†
          </button>
          <h1 className="text-[#1F2937] text-[18px] font-extrabold leading-none">
            Offer Details
          </h1>
          <div className="w-[24px]"></div>
        </div>
      </section>

      <section className="px-4 pt-6 pb-8">
        {/* Main Card */}
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          {/* Location Header */}
          <div className="mb-6 pb-6 border-b border-[#E5E7EB]">
            <h2 className="text-[16px] font-extrabold text-[#1F2937] mb-2">
              {offer.from}, AlgÃ©rie â†’ {offer.to}, AlgÃ©rie
            </h2>
            <p className="text-[14px] text-[#6B7280]">{offer.vehicleType}</p>
          </div>

          {/* Images Carousel */}
          {offer.images.length > 0 && (
            <div className="mb-6 pb-6 border-b border-[#E5E7EB]">
              <div className="relative w-full rounded-[14px] overflow-hidden bg-[#F3F4F6] mb-3">
                <img
                  src={offer.images[currentImageIndex]}
                  alt={`vehicle ${currentImageIndex + 1}`}
                  className="w-full h-80 object-cover"
                />

                {/* Navigation Buttons */}
                {offer.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 flex items-center justify-center text-[#1F2937] hover:bg-white transition"
                    >
                      â€¹
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 flex items-center justify-center text-[#1F2937] hover:bg-white transition"
                    >
                      â€º
                    </button>
                  </>
                )}
              </div>

              {/* Image Indicators */}
              {offer.images.length > 1 && (
                <div className="flex items-center justify-center gap-2">
                  {offer.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-2 h-2 rounded-full transition ${
                        index === currentImageIndex
                          ? "bg-[#FF3B30]"
                          : "bg-[#D1D5DB]"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Details List */}
          <div className="space-y-4">
            {/* Date */}
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 flex items-center justify-center text-[18px]">
                ðŸ“…
              </div>
              <span className="text-[14px] text-[#6B7280] min-w-32">Date</span>
              <span className="text-[14px] font-semibold text-[#2B3445] flex-1">
                {offer.date}
              </span>
            </div>

            {/* Vehicle Type */}
            <div className="flex items-center gap-4 pb-4 border-b border-[#E5E7EB]">
              <div className="w-6 h-6 flex items-center justify-center text-[18px]">
                ðŸšš
              </div>
              <span className="text-[14px] text-[#6B7280] min-w-32">
                Vehicle Type
              </span>
              <span className="text-[14px] font-semibold text-[#2B3445] flex-1">
                {offer.vehicleType}
              </span>
            </div>

            {/* Available Weight */}
            <div className="flex items-center gap-4 pb-4 border-b border-[#E5E7EB]">
              <div className="w-6 h-6 flex items-center justify-center text-[18px]">
                âš–ï¸
              </div>
              <span className="text-[14px] text-[#6B7280] min-w-32">
                Available Weight
              </span>
              <span className="text-[14px] font-semibold text-[#2B3445] flex-1">
                {offer.availableWeight}Kg
              </span>
            </div>

            {/* Available Volume */}
            <div className="flex items-center gap-4 pb-4 border-b border-[#E5E7EB]">
              <div className="w-6 h-6 flex items-center justify-center text-[18px]">
                ðŸ“¦
              </div>
              <span className="text-[14px] text-[#6B7280] min-w-32">
                Available Volume
              </span>
              <span className="text-[14px] font-semibold text-[#2B3445] flex-1">
                {offer.availableVolume}
              </span>
            </div>

            {/* From */}
            <div className="flex items-center gap-4 pb-4 border-b border-[#E5E7EB]">
              <div className="w-6 h-6 flex items-center justify-center text-[18px]">
                ðŸ“
              </div>
              <span className="text-[14px] text-[#6B7280] min-w-32">From</span>
              <span className="text-[14px] font-semibold text-[#2B3445] flex-1">
                {offer.from}
              </span>
            </div>

            {/* To */}
            <div className="flex items-center gap-4 pb-4 border-b border-[#E5E7EB]">
              <div className="w-6 h-6 flex items-center justify-center text-[18px]">
                ðŸŽ¯
              </div>
              <span className="text-[14px] text-[#6B7280] min-w-32">To</span>
              <span className="text-[14px] font-semibold text-[#2B3445] flex-1">
                {offer.to}
              </span>
            </div>

            {/* Passages */}
            {offer.passages.length > 0 && (
              <div className="flex items-start gap-4 pb-4 border-b border-[#E5E7EB]">
                <div className="w-6 h-6 flex items-center justify-center text-[18px] mt-1">
                  ðŸ£ï¸
                </div>
                <div className="flex-1">
                  <span className="text-[14px] text-[#6B7280] block">
                    Passing Through
                  </span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {offer.passages.map((passage, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-[#F0F0F0] text-[12px] font-semibold text-[#2B3445] rounded-full"
                      >
                        {passage}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Phone */}
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 flex items-center justify-center text-[18px]">
                ðŸ“±
              </div>
              <span className="text-[14px] text-[#6B7280] min-w-32">Phone</span>
              <span className="text-[14px] font-semibold text-[#2B3445] flex-1">
                {offer.phone}
              </span>
            </div>
          </div>

          {/* Description Section */}
          {offer.description && (
            <div className="mt-6 pt-6 border-t border-[#E5E7EB]">
              <h3 className="text-[13px] font-bold text-[#6B7280] uppercase tracking-wide mb-3">
                Description
              </h3>
              <p className="text-[13px] text-[#6B7280] leading-6">
                {offer.description}
              </p>
            </div>
          )}

          {/* Back Button */}
          <div className="mt-8">
            <button
              onClick={() => router.back()}
              className="w-full h-12 rounded-[12px] border-2 border-[#E5E7EB] text-[#6B7280] text-[14px] font-semibold hover:bg-[#F9FAFB] transition"
            >
              Back
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
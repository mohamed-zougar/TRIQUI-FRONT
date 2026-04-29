"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function MyOffersClient() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // Example: "offers you posted as a client"
  // For now it matches the request structure used in ClientHome.
  const myClientOffers = [
    {
      id: 1,
      name: "Sami Mansour",
      badge: "VERIFIED",
      badgeColor: "bg-[#DDF8E4] text-[#34A853]",
      price: "2,500 DA",
      cargo: "Furniture â€¢ 150 kg",
      cargoType: "Furniture",
      weight: 150,
      size: "large",
      from: "Dely Ibrahim, Alger",
      to: "Bab Ezzouar, Alger",
      note:
        "Need a large van for a sofa and two armchairs. Careful handling required. Elevator available.",
      time: "ASAP â€¢ Today",
      image:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
    },
    {
      id: 2,
      name: "Meriem Belkaid",
      badge: "REGULAR",
      badgeColor: "bg-[#E8F0FF] text-[#5B86FF]",
      price: "1,200 DA",
      cargo: "Electronics â€¢ 12 kg",
      cargoType: "Electronics",
      weight: 12,
      size: "small",
      from: "Kouba, Alger",
      to: "Hydra, Alger",
      note: "",
      time: "Tomorrow â€¢ 10:00",
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300&auto=format&fit=crop",
    },
  ];

  const filtered = myClientOffers.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      item.cargoType.toLowerCase().includes(q) ||
      item.from.toLowerCase().includes(q) ||
      item.to.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q)
    );
  });

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6] pb-24">
      {/* Header (similar vibe to details page) */}
      <section className="bg-white px-4 pt-4 pb-4 border-b-2 border-[#FF3B30]">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-[#1F2937] text-[24px] leading-none"
          >
            â†
          </button>
          <h1 className="text-[#1F2937] text-[18px] font-extrabold leading-none">
            My Offers
          </h1>
          <div className="w-[24px]" />
        </div>

        {/* Tabs like Home pages */}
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

        {/* Search */}
        <div className="mt-4 bg-[#F3F4F6] rounded-[18px] h-14 px-4 flex items-center gap-3">
          <span className="text-[18px] text-[#9CA3AF]">ðŸ”</span>
          <input
            type="text"
            placeholder="Search in your client offersâ€¦"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none text-[15px] placeholder-[#9CA3AF] text-[#2B3445]"
          />
        </div>
      </section>

      <section className="px-4 pt-5">
        <h2 className="text-[17px] font-extrabold text-[#1F2937]">
          Posted Requests {filtered.length > 0 && `(${filtered.length})`}
        </h2>

        <div className="mt-4 space-y-4">
          {filtered.length > 0 ? (
            filtered.map((request) => (
              <article
                key={request.id}
                className="bg-white rounded-[22px] p-5 shadow-sm"
              >
                {/* Top line */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <img
                      src={request.image}
                      alt={request.name}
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
                        {request.cargo} â€¢ {request.price}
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

                {/* Footer actions */}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="text-[11px] text-[#9CA3AF] font-medium">
                    â± {request.time}
                  </div>

                  <button
                    onClick={() => router.push("/ClientHome/Details")}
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
                You donâ€™t have any client offers matching this search.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Bottom nav stays minimal like your app */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-[#E5E7EB] h-20 px-5 flex items-center justify-between z-10">
        <button
          onClick={() => router.push("/ClientHome")}
          className="flex flex-col items-center gap-1 text-[#94A3B8] min-w-[56px] hover:text-[#6B7280] transition"
        >
          <span className="text-[18px]">âŒ‚</span>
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
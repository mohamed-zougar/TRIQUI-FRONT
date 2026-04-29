import Link from "next/link";

export default function Confirmation() {
  const summaryItems = [
    {
      id: 1,
      iconBg: "bg-[#FFF1F1]",
      iconColor: "text-[#FF4D4F]",
      icon: "📍",
      label: "POINT DE DÉPART",
      value: "Alger, Algérie",
    },
    {
      id: 2,
      iconBg: "bg-[#FFF4EA]",
      iconColor: "text-[#F59E0B]",
      icon: "⎇",
      label: "WILAYA DE PASSAGE",
      value: "BLIDA",
    },
    {
      id: 3,
      iconBg: "bg-[#ECFDF3]",
      iconColor: "text-[#22C55E]",
      icon: "⚑",
      label: "DESTINATION",
      value: "Oran, Algérie",
    },
    {
      id: 4,
      iconBg: "bg-[#EEF4FF]",
      iconColor: "text-[#3B82F6]",
      icon: "🗓",
      label: "DATE & HEURE",
      value: "12/25/2024 — 14:30",
    },
    {
      id: 5,
      iconBg: "bg-[#F5EEFF]",
      iconColor: "text-[#A855F7]",
      icon: "▣",
      label: "VOLUME DE PRODUIT",
      value: "2.5 m³",
    },
  ];

  return (
    <main className="min-h-screen w-full bg-[#F3F4F6] px-4 pt-4 pb-8">
      <header className="flex items-center justify-between">
        <Link
          href="/CreateOfferClient"
          className="text-[#FF3B30] text-[20px] leading-none"
          aria-label="Back"
        >
          ←
        </Link>

        <h1 className="text-[17px] font-extrabold text-[#1F2937]">
          Offer Posted!
        </h1>

        <div className="w-5" />
      </header>

      <section className="pt-20 flex flex-col items-center text-center">
        <div className="w-24 h-24 rounded-full bg-[#FF3B30] flex items-center justify-center shadow-[0_12px_24px_rgba(255,59,48,0.25)]">
          <span className="text-white text-[38px] leading-none">✓</span>
        </div>

        <h2 className="mt-10 text-[18px] font-extrabold text-[#1F2937]">
          Offer Posted!
        </h2>

        <p className="mt-2 text-[13px] leading-4 text-[#94A3B8] max-w-[240px]">
          Your delivery offer has been successfully published.
        </p>
      </section>

      <section className="mt-8 bg-[#F6F7F9] rounded-[24px] border border-[#E6EAF0] px-4 py-4">
        <h3 className="text-center text-[14px] font-extrabold text-[#374151] tracking-wide">
          OFFER SUMMARY
        </h3>

        <div className="mt-4">
          {summaryItems.map((item, index) => (
            <div key={item.id}>
              <div className="flex items-start gap-3 py-3">
                <div
                  className={`w-8 h-8 rounded-lg ${item.iconBg} flex items-center justify-center shrink-0`}
                >
                  <span className={`${item.iconColor} text-[14px]`}>
                    {item.icon}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#B0B7C3]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-[15px] font-semibold text-[#374151]">
                    {item.value}
                  </p>
                </div>
              </div>

              {index !== summaryItems.length - 1 ? (
                <div className="border-b border-[#E5E7EB] ml-11" />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 space-y-3">
        <Link href="/MyOffers" className="block">
          <button className="w-full h-14 rounded-[16px] bg-[#FF3B30] text-white text-[15px] font-extrabold shadow-[0_8px_18px_rgba(255,59,48,0.25)]">
            See My Offers
          </button>
        </Link>

        <Link href="/ClientHome" className="block">
          <button className="w-full h-14 rounded-[16px] bg-[#FF3B30] text-white text-[15px] font-extrabold shadow-[0_8px_18px_rgba(255,59,48,0.25)]">
            Trouver une livraison retour
          </button>
        </Link>

        <Link href="/ClientHome" className="block">
          <button className="w-full h-14 rounded-[16px] border-2 border-[#FF3B30] bg-transparent text-[#FF3B30] text-[15px] font-extrabold">
            Back to Home
          </button>
        </Link>
      </div>
    </main>
  );
}
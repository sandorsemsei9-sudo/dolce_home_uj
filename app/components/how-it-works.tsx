
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

const steps = [
  {
    number: "01",
    icon: "📷",
    title: "Töltsd fel a saját fotódat",
    description:
      "Töltsd fel saját képed, vagy válassz a galériánkból.",
    bg: "/select.webp",
    alt: "Saját fénykép feltöltése az egyedi vászonkép készítéséhez",
  },
  {
    number: "02",
    icon: "🖼️",
    title: "Állítsd be",
    description:
      "Válaszd ki a méretet és formátumot, majd nézd meg előnézetben.",
    bg: "/upload.webp",
    alt: "Egyedi vászonkép méretének és formátumának kiválasztása",
  },
  {
    number: "03",
    icon: "🛒",
    title: "Rendeld meg vászonképed",
    description:
      "Add hozzá a kosárhoz, és pár napon belül megérkezik hozzád.",
    bg: "/order.webp",
    alt: "Egyedi vászonkép online rendelése",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="egyedi-vaszonkep-rendeles"
      aria-labelledby="how-it-works-heading"
      className="relative bg-[#fdfbf9] py-20 md:py-28 overflow-hidden"
    >

      {/* EREDETI HÁTTÉR */}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#f8f3ef]/40 pointer-events-none transform-gpu"
      />

      <div className="relative mx-auto max-w-7xl px-6">

        {/* EREDETI FEJLÉC */}

        <div className="mx-auto mb-16 max-w-3xl text-center">

          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.24em] text-[#d17d58]">
            Egyszerű folyamat
          </p>

          <h2
            id="how-it-works-heading"
            className="text-4xl font-bold tracking-tight text-[#2a211d] md:text-5xl italic leading-tight"
          >
            Hogyan történik az egyedi vászonkép rendelése?
          </h2>

          <p className="mt-5 text-base leading-relaxed text-[#7a665c] opacity-80">
            Töltsd fel kedvenc fotódat, válaszd ki a kívánt méretet és formátumot, majd rendeld meg néhány kattintással. Az egyedi vászonképet prémium minőségű vászonra nyomtatjuk, és rövid határidővel házhoz szállítjuk.
          </p>

        </div>

        {/* KÁRTYA GRID */}

        <div className="grid gap-8 md:grid-cols-3">

          {steps.map((step) => (

            <Link
              href="/egyedi-vaszonkep"
              key={step.number}
              aria-label={`${step.title} – Egyedi vászonkép készítés`}
              className="group relative flex flex-col items-center text-center rounded-[32px] bg-white border border-[#efebe6] shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl active:scale-[0.98] will-change-transform overflow-hidden"
            >

              {/* OPTIMALIZÁLT HÁTTÉRKÉP */}

              <div className="absolute inset-0 z-0 transform-gpu">

                <Image
                  src={step.bg}
                  alt={step.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1280px) 33vw, 390px"
                  loading="lazy"
                  quality={75}
                  className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                />

                {/* EREDETI OVERLAY */}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-white/90 transition-colors duration-500 group-hover:bg-white/75"
                />

              </div>

              {/* EREDETI TARTALOM */}

              <div className="relative z-10 w-full px-6 py-12 md:py-16 flex flex-col items-center">

                <div
                  aria-hidden="true"
                  className="mb-8 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm border border-[#f0ece8] transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 will-change-transform transform-gpu"
                >
                  {step.icon}
                </div>

                <div className="mb-3 text-[10px] font-black uppercase tracking-[0.3em] text-[#d17d58]">
                  {step.number}. Lépés
                </div>

                <h3 className="text-xl font-bold text-[#2a211d] md:text-2xl transition-colors duration-300 group-hover:text-[#d17d58]">
                  {step.title}
                </h3>

                <p className="mt-4 max-w-[240px] text-sm leading-relaxed text-[#7a665c] md:text-base opacity-90">
                  {step.description}
                </p>

                {/* EREDETI ANIMÁLT FELIRAT */}

                <div className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#d17d58] opacity-0 transition-all duration-500 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0">

                  Indítás

                  <span
                    aria-hidden="true"
                    className="text-lg"
                  >
                    →
                  </span>

                </div>

              </div>

            </Link>

          ))}

        </div>

      </div>

    </section>
  );
}

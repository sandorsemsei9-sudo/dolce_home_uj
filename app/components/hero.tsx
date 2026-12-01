"use client";

import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  Navigation,
  Autoplay,
  EffectFade,
  A11y,
} from "swiper/modules";

import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/app/types/product";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

const BASE_URL = "https://www.dolce-home.hu";
const CHRISTMAS_COUPON = "KARACSONY15";

type HeroProps = {
  products: Product[];
  formatPrice: (price: number) => string;
};

// EREDETI ÁRAK

function getOriginalPrice(currentPrice: number): number | null {
  switch (currentPrice) {
    case 4990: return 5990;
    case 5990: return 7490;
    case 6990: return 7990;
    case 7490: return 8990;
    case 7890: return 9990;
    case 7990: return 8990;
    case 8990: return 9990;
    case 9990: return 11990;
    case 11490: return 13990;
    case 11990: return 14990;
    case 12990: return 14990;
    case 14990: return 16990;
    case 16990: return 19990;
    case 21990: return 24990;
    case 26990: return 29990;
    default: return null;
  }
}

// ABSZOLÚT KÉP URL

function getImageUrl(image?: string): string | undefined {
  if (!image) return undefined;

  try {
    const url = new URL(image, BASE_URL);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return undefined;
    }

    return url.href;
  } catch {
    return undefined;
  }
}

// SEO-BARÁT TERMÉKNÉV

function getProductTitle(name: string) {
  return /vászonkép/i.test(name)
    ? name
    : `${name} – Vászonkép`;
}

export default function Hero({
  products,
  formatPrice,
}: HeroProps) {
  const [rotation, setRotation] = useState({
    x: 0,
    y: 0,
  });

  const [isPressed, setIsPressed] = useState(false);

  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  // KUPONKÓD MÁSOLÁSA

  const copyCoupon = async () => {
    try {
      await navigator.clipboard.writeText(CHRISTMAS_COUPON);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  // 3D EFFEKTUS

  const handleMouseMove = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();

    const x = e.clientX - box.left;
    const y = e.clientY - box.top;

    const centerX = box.width / 2;
    const centerY = box.height / 2;

    const rotateX = (y - centerY) / 6;
    const rotateY = (centerX - x) / 6;

    setRotation({
      x: rotateX,
      y: rotateY,
    });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
    setIsPressed(false);
  };

  const heroProducts = products || [];

  // ITEMLIST STRUKTURÁLT ADATOK

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${BASE_URL}/#hero-products`,
    name: "Kiemelt Dolce Home vászonképek",
    numberOfItems: heroProducts.length,

    itemListElement: heroProducts.map(
      (product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: product.name,
        url: `${BASE_URL}/vaszonkepek/${product.slug}`,
        image: getImageUrl(product.image),
      })
    ),
  };

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[#f8f3ef]"
    >
      {/* SEO STRUKTURÁLT ADATOK */}

      {heroProducts.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
      )}

      {/* HÁTTÉRKÉP */}

      <div
        className="absolute inset-0 z-0"
        aria-hidden="true"
      >
        <Image
          src="/dolce-home-vaszonkepek-modern-nappali.webp"
          alt=""
          fill
          className="object-cover opacity-60"
          priority
          sizes="100vw"
        />
      </div>

      <style jsx global>{`
        @keyframes fadeInSlide {
          from {
            transform: translateY(12px);
          }

          to {
            transform: translateY(0);
          }
        }

        @keyframes floatingImage {
          0%, 100% {
            transform: translateY(0) scale(1);
          }

          50% {
            transform: translateY(-10px) scale(1.01);
          }
        }

        .animate-hero-text {
          animation: fadeInSlide 0.8s ease-out forwards;
        }

        .animate-floating-img {
          animation: floatingImage 4s ease-in-out infinite;
        }

        .delay-1 {
          animation-delay: 0.2s;
        }

        .delay-2 {
          animation-delay: 0.4s;
        }

        .delay-3 {
          animation-delay: 0.6s;
        }

        .perspective-container {
          perspective: 1200px;
        }

        .glass-btn-3d {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.6);
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 55px;
          height: 55px;
          border-radius: 24px;
        }

        .glass-btn-3d:hover {
          background: rgba(255, 255, 255, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.12);
        }

        .btn-pressed {
          transform: scale(0.92) translateZ(0) !important;
          box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.1);
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-hero-text,
          .animate-floating-img {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* ÁTMENETES OVERLAY */}

      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-r from-[#f8f3ef]/95 via-[#f8f3ef]/80 to-transparent"
      />

      {/* KARÁCSONYI FELSŐ AKCIÓS SÁV */}

      <div className="relative z-20 bg-[#873b3b] px-4 py-3 text-center text-sm font-medium text-white">
        <span aria-hidden="true">✦ </span>

        Karácsonyi ajándékakció –{" "}
        <strong>15% kedvezmény</strong>

        <span aria-hidden="true"> ✦</span>
      </div>

      {/* HERO TARTALOM */}

      <div className="relative z-20 mx-auto flex max-w-7xl flex-col gap-10 px-6 py-8 md:grid md:grid-cols-[1.05fr_0.95fr] md:items-center md:py-16">

        {/* SZÖVEGES OLDAL */}

        <div className="mb-10 max-w-xl md:mb-0">

          {/* KARÁCSONYI FELIRAT */}

          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#873b3b]">
            Ajándékozz emlékeket karácsonyra!
          </p>

          {/* SEO H1 CÍMSOR */}

          <h1
            id="hero-heading"
            className="animate-hero-text delay-1 text-4xl font-semibold leading-[1.1] tracking-tight text-[#2a211d] md:text-5xl lg:text-6xl"
          >
            Egyedi vászonképek saját fotóból –

            <span className="block text-[#873b3b]">
              örök emlék karácsonyra.
            </span>
          </h1>

          {/* LEÍRÁS */}

          <p className="animate-hero-text delay-2 mt-5 max-w-lg text-base leading-relaxed text-[#5e4d45] md:text-lg">
            Lepd meg szeretteidet személyre szabott, prémium
            vászonképpel, vagy válogass készleten lévő akciós
            design vászonképeink közül.
          </p>

          {/* KARÁCSONYI KUPONKÁRTYA */}

          <div className="mt-6 rounded-2xl border border-[#d9b8a5] bg-[#fff9f4]/95 p-4 shadow-sm sm:p-5">

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">

              <span className="text-4xl font-black tracking-tight text-[#873b3b]">
                −15%
              </span>

              <div>
                <p className="text-sm font-bold text-[#2a211d]">
                  Karácsonyi kedvezmény
                </p>

                <p className="text-xs text-[#5e4d45]">
                  Használd a kuponkódot a rendelésnél!
                </p>
              </div>

            </div>

            {/* KUPONKÓD ÉS MÁSOLÁS */}

            <div className="mt-3 flex flex-wrap items-center gap-2">

              <span className="select-all rounded-lg border border-dashed border-[#b58b75] bg-white px-3 py-2 text-sm font-bold tracking-wider text-[#873b3b]">
                {CHRISTMAS_COUPON}
              </span>

              <button
                type="button"
                onClick={copyCoupon}
                className="rounded-lg bg-[#873b3b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#6e2d2d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#873b3b]"
              >
                {copyStatus === "copied"
                  ? "✓ Másolva"
                  : "Kupon másolása"}
              </button>

            </div>

            {/* MÁSOLÁS VISSZAJELZÉSE */}

            <p
              role="status"
              className="mt-2 text-xs text-[#5e4d45]"
            >
              {copyStatus === "copied" &&
                "A kuponkód a vágólapra került."}

              {copyStatus === "error" &&
                "A másolás nem sikerült. Jelöld ki és másold a kódot kézzel."}
            </p>

          </div>

          {/* CTA GOMBOK */}

          <div className="animate-hero-text delay-3 mt-8 flex flex-wrap gap-4">

            <Link
              href="/egyedi-vaszonkep"
              className="rounded-2xl bg-[#d17d58] px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#b06a4a]"
            >
              Feltöltöm a képem
            </Link>

            <Link
              href="/vaszonkepek"
              className="rounded-2xl border border-[#dccfc5] bg-white/90 px-7 py-3.5 text-base font-semibold text-[#463732] shadow-sm transition hover:bg-white"
            >
              Akciós vászonképek
            </Link>

          </div>

          {/* BIZALMI ELEMEK */}

          <div className="mt-8 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#7a675d]">

            <span className="flex items-center gap-1">
              ✓ Biztonságos fizetés
            </span>

            <span aria-hidden="true">•</span>

            <span>⚡ Gyors szállítás</span>

            <span aria-hidden="true">•</span>

            <span>🛡️ Prémium minőség</span>

          </div>

        </div>

        {/* SWIPER TERMÉKSLIDER */}

        {heroProducts.length > 0 && (

          <div className="relative w-full overflow-visible">

            <div className="mx-auto max-w-[620px]">

              <div className="relative">

                {heroProducts.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Előző vászonkép"
                      className="hero-prev absolute -left-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl shadow-md transition hover:bg-white"
                    >
                      ‹
                    </button>

                    <button
                      type="button"
                      aria-label="Következő vászonkép"
                      className="hero-next absolute -right-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl shadow-md transition hover:bg-white"
                    >
                      ›
                    </button>
                  </>
                )}

                <Swiper
                  modules={[
                    Navigation,
                    Autoplay,
                    EffectFade,
                    A11y,
                  ]}

                  effect="fade"

                  fadeEffect={{
                    crossFade: true,
                  }}

                  speed={800}

                  loop={heroProducts.length > 1}

                  autoplay={
                    heroProducts.length > 1
                      ? {
                          delay: 5000,
                          disableOnInteraction: false,
                          pauseOnMouseEnter: true,
                        }
                      : false
                  }

                  navigation={
                    heroProducts.length > 1
                      ? {
                          prevEl: ".hero-prev",
                          nextEl: ".hero-next",
                        }
                      : false
                  }

                  a11y={{
                    enabled: true,
                    prevSlideMessage: "Előző vászonkép",
                    nextSlideMessage: "Következő vászonkép",
                    slideLabelMessage: "{{index}} / {{slidesLength}}",
                  }}
                >

                  {heroProducts.map((product, index) => {
                    const originalPrice =
                      getOriginalPrice(product.price);

                    const productTitle =
                      getProductTitle(product.name);

                    return (

                      <SwiperSlide key={product.id}>

                        <Link
                          href={`/vaszonkepek/${product.slug}`}
                          aria-label={`${productTitle} megtekintése`}
                          className="group flex flex-col outline-none"
                        >

                          <div className="relative flex min-h-[400px] items-center justify-center px-4 md:min-h-[480px] md:px-10">

                            {/* INTERAKTÍV 3D GOMB */}

                            <div className="perspective-container absolute left-6 top-6 z-40">

                              <div
                                className={`glass-btn-3d transition-all duration-200 ease-out ${
                                  isPressed ? "btn-pressed" : ""
                                }`}

                                style={{
                                  transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
                                  transformStyle: "preserve-3d",
                                }}

                                onMouseMove={handleMouseMove}
                                onMouseLeave={handleMouseLeave}

                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setIsPressed(true);
                                }}

                                onMouseUp={() =>
                                  setIsPressed(false)
                                }
                              >

                                <div
                                  className="flex h-full w-full items-center justify-center"
                                  style={{
                                    transform: "translateZ(30px)",
                                  }}
                                >

                                  <svg
                                    viewBox="0 0 100 100"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-12 w-12"
                                    aria-hidden="true"
                                  >

                                    <path
                                      d="M25 35 C 35 20, 65 20, 75 35"
                                      stroke="#2a211d"
                                      strokeWidth="6"
                                      strokeLinecap="round"
                                    />

                                    <path
                                      d="M75 35 L 75 22 M 75 35 L 62 35"
                                      stroke="#2a211d"
                                      strokeWidth="6"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />

                                    <path
                                      d="M75 65 C 65 80, 35 80, 25 65"
                                      stroke="#2a211d"
                                      strokeWidth="6"
                                      strokeLinecap="round"
                                    />

                                    <path
                                      d="M25 65 L 25 78 M 25 65 L 38 65"
                                      stroke="#2a211d"
                                      strokeWidth="6"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />

                                    <text
                                      x="50"
                                      y="58"
                                      fontFamily="Arial, sans-serif"
                                      fontSize="24"
                                      fontWeight="900"
                                      fill="#2a211d"
                                      textAnchor="middle"
                                    >
                                      3D
                                    </text>

                                  </svg>

                                </div>

                              </div>

                            </div>

                            {/* AKCIÓS TERMÉKÁRAK */}

                            <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3 rounded-xl bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur">

                              {originalPrice && (

                                <span className="text-xs font-semibold text-[#d17d58] line-through">
                                  {formatPrice(originalPrice)}
                                </span>

                              )}

                              <span className="text-sm font-black text-[#2a211d]">

                                {formatPrice(product.price)}{" "}

                                <span className="text-[10px] font-bold uppercase tracking-tighter text-[#8a7f76]">
                                  -tól
                                </span>

                              </span>

                            </div>

                            {/* OPTIMALIZÁLT TERMÉKKÉPEK */}

                            <div className="animate-floating-img relative h-[350px] w-full md:h-[450px]">

                              <Image
                                src={product.image}
                                alt={productTitle}
                                fill
                                sizes="(max-width: 767px) 90vw, (max-width: 1280px) 45vw, 540px"
                                className="object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.15)] transition-transform duration-700 group-hover:scale-105"
                                priority={index === 0}
                              />

                            </div>

                          </div>

                          {/* TERMÉKNÉV ÉS KATEGÓRIA */}

                          <div className="mt-4 border-l-4 border-[#d17d58] pl-4 transition-all group-hover:pl-6">

                            <p className="text-[11px] uppercase tracking-[0.2em] text-[#b07a5e]">
                              {product.category}
                            </p>

                            <h2 className="mt-1 text-2xl font-bold text-[#2a211d] transition-colors group-hover:text-[#d17d58]">
                              {product.name}
                            </h2>

                          </div>

                        </Link>

                      </SwiperSlide>

                    );
                  })}

                </Swiper>

              </div>

            </div>

          </div>

        )}

      </div>

    </section>
  );
}
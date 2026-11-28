
"use client";

import { useState, useEffect, useId } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Allura } from "next/font/google";
import { useCartStore } from "../store/useCartStore";

const allura = Allura({
  subsets: ["latin"],
  weight: "400",
});

// EREDETI MENÜPONTOK

const navLinks = [
  { label: "Főoldal", href: "/" },
  { label: "Vászonképek", href: "/vaszonkepek" },
  { label: "Egyedi vászonkép", href: "/egyedi-vaszonkep" },
  { label: "Blog", href: "/blog" },
  { label: "Kapcsolat", href: "/kapcsolat" },
];

export default function Navbar() {
  const pathname = usePathname();
  const mobileMenuId = useId();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const items = useCartStore((state) => state.items);

  const cartCount = items.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  // MOBILMENÜ BEZÁRÁSA OLDALVÁLTÁSKOR

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // MOBILMENÜ BEZÁRÁSA ESC GOMBBAL

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/90 border-b border-[#efebe6] backdrop-blur-md py-3 shadow-sm"
          : "bg-[#fdfbf9]/50 py-5"
      }`}
    >

      <div className="mx-auto max-w-7xl px-6">

        <div className="flex items-center justify-between">

          {/* EREDETI LOGÓ ÉS MÁRKANÉV */}

          <Link
            href="/"
            aria-label="Dolce Home – Főoldal"
            className="group flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-[#d17d58] rounded-xl"
          >

            <div className="relative h-12 w-12 overflow-hidden rounded-full border border-[#efebe6] bg-white p-1.5 shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:shadow-md group-hover:border-[#d17d58]/30">

              <Image
                src="/logo.png"
                alt="Dolce Home"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />

            </div>

            <span
              className={`${allura.className} text-3xl md:text-4xl text-[#2a211d] transition-all duration-300 group-hover:text-[#d17d58] -mb-1`}
            >
              Dolce Home
            </span>

          </Link>

          {/* DESKTOP NAVIGÁCIÓ */}

          <nav
            aria-label="Fő navigáció"
            className="hidden items-center gap-10 lg:flex"
          >

            {navLinks.map((link) => (

              <Link
                key={link.href}
                href={link.href}
                aria-current={
                  pathname === link.href
                    ? "page"
                    : undefined
                }
                className="group/link relative text-[11px] font-black uppercase tracking-[0.2em] text-[#7a665c] transition-colors hover:text-[#2a211d]"
              >

                {link.label}

                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-[1.5px] w-0 bg-[#d17d58] transition-all duration-300 group-hover/link:w-full"
                />

              </Link>

            ))}

          </nav>

          {/* JOBB OLDAL – KOSÁR ÉS MOBILMENÜ */}

          <div className="flex items-center gap-4">

            {/* EREDETI KOSÁR ANIMÁCIÓ */}

            <Link
              href="/kosar"
              prefetch={false}
              aria-label={
                mounted
                  ? `Kosár – ${cartCount} termék`
                  : "Kosár"
              }
              aria-current={
                pathname === "/kosar"
                  ? "page"
                  : undefined
              }
              className="relative flex h-11 items-center gap-3 rounded-full border border-[#efebe6] bg-white px-5 transition-all duration-300 hover:border-[#d17d58] hover:shadow-md hover:-translate-y-0.5 group"
            >

              <div className="relative">

                <svg
                  aria-hidden="true"
                  className="h-5 w-5 text-[#2a211d] transition-colors group-hover:text-[#d17d58]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />

                </svg>

                {mounted && cartCount > 0 && (

                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#d17d58] text-[9px] font-bold text-white animate-in zoom-in duration-300"
                  >
                    {cartCount}
                  </span>

                )}

              </div>

              <span className="hidden text-xs font-bold uppercase tracking-wider text-[#2a211d] sm:block group-hover:text-[#d17d58]">
                Kosár
              </span>

            </Link>

            {/* MOBILMENÜ GOMB */}

            <button
              type="button"
              aria-label={
                mobileOpen
                  ? "Menü bezárása"
                  : "Menü megnyitása"
              }
              aria-expanded={mobileOpen}
              aria-controls={mobileMenuId}
              onClick={() =>
                setMobileOpen((prev) => !prev)
              }
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#efebe6] bg-white text-[#2a211d] transition-all hover:bg-[#f8f3ef] lg:hidden"
            >

              <div
                aria-hidden="true"
                className="relative h-5 w-5"
              >

                <span
                  className={`absolute block h-0.5 w-5 bg-current transition-all duration-300 ${
                    mobileOpen
                      ? "top-2 rotate-45"
                      : "top-1"
                  }`}
                />

                <span
                  className={`absolute block h-0.5 w-5 bg-current transition-all duration-300 top-2 ${
                    mobileOpen
                      ? "opacity-0"
                      : "opacity-100"
                  }`}
                />

                <span
                  className={`absolute block h-0.5 w-5 bg-current transition-all duration-300 ${
                    mobileOpen
                      ? "top-2 -rotate-45"
                      : "top-3"
                  }`}
                />

              </div>

            </button>

          </div>

        </div>

        {/* EREDETI MOBILMENÜ */}

        <div
          id={mobileMenuId}
          aria-hidden={!mobileOpen}
          className={`overflow-hidden transition-all duration-500 lg:hidden ${
            mobileOpen
              ? "max-h-[400px] opacity-100 py-8"
              : "max-h-0 opacity-0"
          }`}
        >

          <nav
            aria-label="Mobil navigáció"
            className="flex flex-col gap-6 border-t border-[#efebe6] pt-6"
          >

            {navLinks.map((link) => (

              <Link
                key={link.href}
                href={link.href}
                tabIndex={mobileOpen ? 0 : -1}
                aria-current={
                  pathname === link.href
                    ? "page"
                    : undefined
                }
                onClick={() =>
                  setMobileOpen(false)
                }
                className="text-lg font-bold text-[#2a211d] hover:text-[#d17d58] transition-colors"
              >

                {link.label}

              </Link>

            ))}

          </nav>

        </div>

      </div>

    </header>
  );
}

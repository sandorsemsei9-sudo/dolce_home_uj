
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

// KUPONGENERÁLÁS

const generateCouponCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";

  for (let i = 0; i < 6; i++) {
    result += chars.charAt(
      Math.floor(Math.random() * chars.length)
    );
  }

  return `DH-${result}`;
};

export default function Footer() {
  const [email, setEmail] = useState("");

  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [generatedCode, setGeneratedCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const supabase = createClient();

  // KUPON MÁSOLÁSA

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  // HÍRLEVÉL-FELIRATKOZÁS

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (status === "loading") return;

    setStatus("loading");
    setErrorMessage("");

    const newCode = generateCouponCode();

    const expiresAt = new Date();

    expiresAt.setHours(expiresAt.getHours() + 24);

    try {
      // FELIRATKOZÁS MENTÉSE

      const { error: subError } = await supabase
        .from("newsletter_subs")
        .insert([{ email }]);

      if (subError) {
        if (subError.code === "23505") {
          throw new Error(
            "Ez az e-mail cím már feliratkozott!"
          );
        }

        throw subError;
      }

      // 10%-OS KUPON LÉTREHOZÁSA

      const { error: couponError } = await supabase
        .from("coupons")
        .insert([
          {
            code: newCode,
            discount_value: 10,
            discount_type: "percentage",
            expires_at: expiresAt.toISOString(),
            is_one_time: true,
          },
        ]);

      if (couponError) throw couponError;

      setGeneratedCode(newCode);
      setStatus("success");
      setEmail("");

    } catch (err: any) {
      setErrorMessage(
        err.message || "Hiba történt."
      );

      setStatus("error");
    }
  };

  return (
    <footer className="border-t border-[#efebe6] bg-[#fdfbf9] text-[#2a211d]">

      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">

        {/* HÍRLEVÉL ÉS KUPON */}

        <section
          aria-labelledby="footer-newsletter-heading"
          className="mb-20 flex flex-col items-center text-center"
        >

          <h2
            id="footer-newsletter-heading"
            className="text-3xl font-semibold tracking-tight text-[#2a211d] md:text-5xl"
          >
            {status === "success"
              ? "Üdvözlünk a körünkben!"
              : "Maradj naprakész"}{" "}

            <br />

            <span className="text-[#d17d58]">
              {status === "success"
                ? "Íme a kedvezményed"
                : "a Dolce Home újdonságaival"}
            </span>

          </h2>

          <div
            aria-live="polite"
            className="mt-4 max-w-md"
          >

            {status === "success" ? (

              <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">

                <p className="mb-4 text-[#5e4d45]">
                  Használd ezt a kódot a pénztárnál
                  (24 óráig érvényes):
                </p>

                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={`Kuponkód másolása: ${generatedCode}`}
                  className="group relative flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#d17d58] bg-white px-8 py-3 transition-all hover:bg-[#fdf8f5]"
                >

                  <span className="text-xl font-bold tracking-widest text-[#d17d58]">
                    {generatedCode}
                  </span>

                  <span className="text-xs font-medium text-[#d17d58] opacity-60 group-hover:opacity-100">
                    {copied ? "Másolva! ✓" : "Másolás"}
                  </span>

                </button>

              </div>

            ) : (

              <p className="text-[#5e4d45]">
                Iratkozz fel, és egy{" "}
                <strong>-10%-os egyedi kupont</strong>{" "}
                kapsz az első vásárlásodhoz!
              </p>

            )}

          </div>

          {status !== "success" && (

            <form
              onSubmit={handleSubmit}
              aria-label="Hírlevél-feliratkozás"
              className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row"
            >

              <input
                type="email"
                name="email"
                autoComplete="email"
                aria-label="E-mail-címed"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email címed..."
                className="w-full rounded-2xl border border-[#efebe6] bg-white px-6 py-4 text-sm outline-none transition-all focus:border-[#d17d58] focus:ring-1 focus:ring-[#d17d58] placeholder:text-[#b0a8a0]"
              />

              <button
                type="submit"
                disabled={status === "loading"}
                className="rounded-2xl bg-[#d17d58] px-8 py-4 text-sm font-bold text-white transition-all hover:bg-[#b06746] hover:shadow-lg active:scale-95 shrink-0 disabled:opacity-50"
              >
                {status === "loading"
                  ? "Folyamatban..."
                  : "Kérem a kupont"}
              </button>

            </form>

          )}

          {status === "error" && (

            <p
              role="alert"
              className="mt-4 text-sm font-medium text-red-500"
            >
              {errorMessage}
            </p>

          )}

        </section>

        {/* EREDETI NÉGYOSZLOPOS LÁBLÉC */}

        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* MÁRKA ÉS KÖZÖSSÉGI OLDALAK */}

          <div className="flex flex-col gap-6">

            <h3 className="text-xl font-bold tracking-tight text-[#2a211d]">
              Dolce Home Vászonképek
            </h3>

            <p className="text-sm leading-relaxed text-[#5e4d45]">
              Akciós vászonképek és egyedi vászonkép készítés,
              hogy különleges hangulatot teremts otthonod
              minden helyiségében.
            </p>

            <div className="flex gap-4">

              {/* FACEBOOK */}

              <Link
                href="https://www.facebook.com/dolce.home.vaszonkepek/"
                aria-label="Dolce Home Facebook oldal"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#efebe6] text-[#5e4d45] transition-all hover:border-[#d17d58] hover:text-[#d17d58]"
              >

                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M22 12a10 10 0 10-11.5 9.9v-7H7v-3h3.5V9.5c0-3.4 2-5.3 5-5.3 1.4 0 2.8.2 2.8.2v3h-1.6c-1.6 0-2.1 1-2.1 2v2.4H18l-.6 3h-2.8v7A10 10 0 0022 12z" />
                </svg>

              </Link>

              {/* INSTAGRAM */}

              <Link
                href="https://www.instagram.com/dolce.home.vaszonkepek/"
                aria-label="Dolce Home Instagram oldal"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#efebe6] text-[#5e4d45] transition-all hover:border-[#d17d58] hover:text-[#d17d58]"
              >

                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M7 2C4.2 2 2 4.2 2 7v10c0 2.8 2.2 5 5 5h10c2.8 0 5-2.2 5-5V7c0-2.8-2.2-5-5-5H7zm10 2c1.7 0 3 1.3 3 3v10c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3V7c0-1.7 1.3-3 3-3h10zm-5 3.5A5.5 5.5 0 1017.5 13 5.5 5.5 0 0012 7.5zm0 2A3.5 3.5 0 1115.5 13 3.5 3.5 0 0112 9.5zM18 6.5a1 1 0 110 2 1 1 0 010-2z" />
                </svg>

              </Link>

              {/* TIKTOK */}

              <Link
                href="https://www.tiktok.com/@dolce.home.vaszonkepek"
                aria-label="Dolce Home TikTok oldal"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#efebe6] text-[#5e4d45] transition-all hover:border-[#d17d58] hover:text-[#d17d58]"
              >

                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.24h-3.06v13.18a2.74 2.74 0 11-2.74-2.74c.31 0 .61.05.89.15V9.93a5.8 5.8 0 00-.89-.07A5.8 5.8 0 1015.82 15V8.31a7.84 7.84 0 004.59 1.48V6.69h-.82z" />
                </svg>

              </Link>

            </div>

          </div>

          {/* FELFEDEZÉS */}

          <div className="flex flex-col gap-4">

            <p className="text-xs font-black uppercase tracking-widest text-[#d17d58]">
              Felfedezés
            </p>

            <nav
              aria-label="Lábléc navigáció"
              className="flex flex-col gap-3 text-sm font-medium"
            >

              <Link
                href="/vaszonkepek"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                Vászonképek
              </Link>

              <Link
                href="/egyedi-vaszonkep"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                Egyedi vászonkép
              </Link>

              <Link
                href="/blog"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                Blog
              </Link>

              <Link
                href="/kapcsolat"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                Kapcsolat
              </Link>

            </nav>

          </div>

          {/* JOGI INFORMÁCIÓK */}

          <div className="flex flex-col gap-4">

            <p className="text-xs font-black uppercase tracking-widest text-[#d17d58]">
              Információk
            </p>

            <nav
              aria-label="Jogi és vásárlási információk"
              className="flex flex-col gap-3 text-sm font-medium"
            >

              <Link
                href="/aszf"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                ÁSZF
              </Link>

              <Link
                href="/adatvedelem"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                Adatvédelem
              </Link>

              <Link
                href="/szallitasi-infok"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                Szállítási infók
              </Link>

              <Link
                href="/visszakuldes"
                className="text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                Visszaküldés
              </Link>

            </nav>

          </div>

          {/* KAPCSOLATTARTÁSI ADATOK */}

          <div className="flex flex-col gap-4">

            <p className="text-xs font-black uppercase tracking-widest text-[#d17d58]">
              Kapcsolat
            </p>

            <address className="flex flex-col gap-3 text-sm font-medium not-italic">

              <a
                href="mailto:dolce.home.hungary@gmail.com"
                className="flex items-center gap-2 text-[#5e4d45] transition hover:text-[#d17d58] break-all"
              >
                <span aria-hidden="true">✉</span>
                dolce.home.hungary@gmail.com
              </a>

              <a
                href="tel:+36702465783"
                className="flex items-center gap-2 text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                <span aria-hidden="true">📞</span>
                +36 70 246 5783
              </a>

              <a
                href="tel:+36705310124"
                className="flex items-center gap-2 text-[#5e4d45] transition hover:text-[#d17d58]"
              >
                <span aria-hidden="true">📞</span>
                +36 70 531 0124
              </a>

            </address>

          </div>

        </div>

        {/* EREDETI ALSÓ SÁV */}

        <div className="mt-20 flex flex-col items-center justify-between gap-6 border-t border-[#efebe6] pt-8 text-xs font-medium text-[#9a8f84] md:flex-row">

          <p>
            © {new Date().getFullYear()} Dolce Home.
            Minden jog fenntartva.
          </p>

          <div className="flex gap-8">

            <span className="flex gap-1 items-center">
              Magyar termék 🇭🇺
            </span>

            <Link
              href="/impresszum"
              className="hover:text-[#2a211d]"
            >
              Impresszum
            </Link>

          </div>

        </div>

      </div>

    </footer>
  );
}

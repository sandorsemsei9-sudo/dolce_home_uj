
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Impresszum",

  description:
    "A Dolce Home webáruház üzemeltetőjének adatai, elérhetőségei, nyilvántartási információi és tárhelyszolgáltatójának adatai.",

  alternates: {
    canonical: "https://www.dolce-home.hu/impresszum",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function Impresszum() {
  return (
    <main className="min-h-screen bg-[#f8f3ef] py-16 px-6 md:py-24">

      <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-[#ede3da]">

        {/* VISSZA GOMB */}

        <Link
          href="/"
          className="text-[#d17d58] font-semibold text-sm uppercase tracking-wider hover:underline mb-8 block"
        >
          ← Vissza a főoldalra
        </Link>

        <h1 className="text-3xl md:text-4xl font-semibold text-[#2a211d] mb-10 border-b border-[#ede3da] pb-6">
          Impresszum
        </h1>

        <div className="space-y-8 text-[#5e4d45] leading-relaxed">

          {/* SZOLGÁLTATÓ ADATAI */}

          <section>

            <h2 className="text-xl font-bold text-[#2a211d] mb-3">
              A szolgáltató adatai
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>

                <p className="text-xs uppercase tracking-widest text-[#b07a5e] font-semibold">
                  Név / Cégnév
                </p>

                <p className="font-medium text-lg text-[#2a211d]">
                  Semsei Sándor E.V.
                </p>

              </div>

              <div>

                <p className="text-xs uppercase tracking-widest text-[#b07a5e] font-semibold">
                  Székhely
                </p>

                <p>
                  8533 Malomsok, Szabadság utca 16.
                </p>

              </div>

              <div>

                <p className="text-xs uppercase tracking-widest text-[#b07a5e] font-semibold">
                  Webáruház neve
                </p>

                <p>Dolce Home</p>

              </div>

              <div>

                <p className="text-xs uppercase tracking-widest text-[#b07a5e] font-semibold">
                  Weboldal
                </p>

                <Link
                  href="/"
                  className="hover:text-[#d17d58] transition-colors"
                >
                  www.dolce-home.hu
                </Link>

              </div>

            </div>

          </section>

          {/* KAPCSOLATTARTÁSI ADATOK */}

          <section>

            <h2 className="text-xl font-bold text-[#2a211d] mb-3">
              Elérhetőségek
            </h2>

            <address className="grid grid-cols-1 md:grid-cols-2 gap-4 not-italic">

              <div>

                <p className="text-xs uppercase tracking-widest text-[#b07a5e] font-semibold">
                  E-mail cím
                </p>

                <a
                  href="mailto:dolce.home.hungary@gmail.com"
                  className="font-medium break-all hover:text-[#d17d58] transition-colors"
                >
                  dolce.home.hungary@gmail.com
                </a>

              </div>

              <div>

                <p className="text-xs uppercase tracking-widest text-[#b07a5e] font-semibold">
                  Telefonszám
                </p>

                <a
                  href="tel:+36702465783"
                  className="hover:text-[#d17d58] transition-colors"
                >
                  +36 70 246 5783
                </a>

              </div>

            </address>

          </section>

          {/* NYILVÁNTARTÁSI ADATOK */}

          <section className="bg-[#fffcf9] p-6 rounded-2xl border border-[#f3e9e0]">

            <h2 className="text-xl font-bold text-[#2a211d] mb-3">
              Nyilvántartási adatok
            </h2>

            <div className="space-y-3">

              <p>
                <span className="font-semibold">
                  Adószám:
                </span>{" "}
                92235647-1-39
              </p>

              <p>
                <span className="font-semibold">
                  Egyéni vállalkozói nyilvántartási szám:
                </span>{" "}
                62602408
              </p>

              <p>
                <span className="font-semibold">
                  Nyilvántartást vezető hatóság:
                </span>{" "}
                Nemzeti Adó- és Vámhivatal (NAV)
              </p>

              <p>
                <span className="font-semibold">
                  Kamarai tagság:
                </span>{" "}
                Veszprém Vármegyei Kereskedelmi és Iparkamara
              </p>

            </div>

          </section>

          {/* TÁRHELYSZOLGÁLTATÓ */}

          <section>

            <h2 className="text-xl font-bold text-[#2a211d] mb-3">
              Tárhelyszolgáltató adatai
            </h2>

            <div className="p-4 border-l-4 border-[#d17d58] bg-[#fdfaf8] space-y-2">

              <p className="font-semibold text-[#2a211d]">
                Vercel Inc.
              </p>

              <p>
                <span className="font-semibold">Cím:</span>{" "}
                440 N Barranca Ave #4133,
                Covina, CA 91723,
                Amerikai Egyesült Államok
              </p>

              <p>
                <span className="font-semibold">
                  E-mail (adatvédelem):
                </span>{" "}

                <a
                  href="mailto:privacy@vercel.com"
                  className="hover:text-[#d17d58] transition-colors"
                >
                  privacy@vercel.com
                </a>

              </p>

              <p>
                <span className="font-semibold">
                  Weboldal:
                </span>{" "}

                <a
                  href="https://vercel.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#d17d58] transition-colors"
                >
                  https://vercel.com/
                </a>

              </p>

              <p>
                <span className="font-semibold">
                  Kapcsolat:
                </span>{" "}

                <a
                  href="https://vercel.com/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#d17d58] transition-colors"
                >
                  https://vercel.com/contact
                </a>

              </p>

            </div>

          </section>

          {/* JOGI TÁJÉKOZTATÓK */}

          <section>

            <h2 className="text-xl font-bold text-[#2a211d] mb-3">
              Jogi tájékoztatók
            </h2>

            <div className="flex flex-col gap-2">

              <Link
                href="/aszf"
                className="text-[#d17d58] hover:underline"
              >
                Általános Szerződési Feltételek
              </Link>

              <Link
                href="/adatvedelem"
                className="text-[#d17d58] hover:underline"
              >
                Adatkezelési tájékoztató
              </Link>

              <Link
                href="/szallitasi-infok"
                className="text-[#d17d58] hover:underline"
              >
                Szállítási információk
              </Link>

              <Link
                href="/visszakuldes"
                className="text-[#d17d58] hover:underline"
              >
                Visszaküldési feltételek
              </Link>

            </div>

          </section>

          {/* SZERZŐI JOGOK */}

          <section className="text-sm pt-6 opacity-80">

            <p>
              A weboldalon megjelenő saját szövegek,
              képek, grafikák és egyéb tartalmak
              szerzői jogi védelem alatt állnak.
              A Dolce Home tulajdonában álló tartalmak
              felhasználása kizárólag előzetes írásbeli
              engedéllyel lehetséges, a jogszabályban
              meghatározott kivételektől eltekintve.
            </p>

            <p className="mt-4">
              © {new Date().getFullYear()} Dolce Home.
              Minden jog fenntartva.
            </p>

          </section>

        </div>

      </div>

    </main>
  );
}

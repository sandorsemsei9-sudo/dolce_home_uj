
import React from "react";
import Link from "next/link";
import Image from "next/image";

type CategoryItem = {
  title: string;
  subtitle: string;
  image: string;
  href: string;
  gridClass: string;
  sizes: string;
  alt: string;
};

// KATEGÓRIÁK

const items: CategoryItem[] = [
  {
    title: "Állatvilág",
    subtitle: "Vad, különleges és lenyűgöző állatok",
    image: "/images/oroszlanok-textúra.webp",
    href: "/vaszonkepek/kategoria/allatvilag",
    gridClass: "md:col-span-2 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 33vw, 400px",
    alt: "Állatvilág témájú vászonképek",
  },
  {
    title: "Természet",
    subtitle: "Nyugodt tájak és természet ihlette képek",
    image: "/images/falu.webp",
    href: "/vaszonkepek/kategoria/termeszet",
    gridClass: "md:col-span-2 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 33vw, 400px",
    alt: "Természeti és tájképes vászonképek",
  },
  {
    title: "Gyerekszoba",
    subtitle: "Álomszerű képek a gyerekszoba egyedi hangulatához",
    image: "/images/macska-textúra.webp",
    href: "/vaszonkepek/kategoria/gyerekszoba",
    gridClass: "md:col-span-2 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 33vw, 400px",
    alt: "Gyerekszobai vászonképek",
  },
  {
    title: "Városok",
    subtitle: "Ikonikus helyek és lenyűgöző épületek",
    image: "/images/parizs.webp",
    href: "/vaszonkepek/kategoria/varosok",
    gridClass: "md:col-span-3 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 50vw, 610px",
    alt: "Városokat és épületeket ábrázoló vászonképek",
  },
  {
    title: "Absztrakt",
    subtitle: "Modern, karakteres kompozíciók",
    image: "/images/tűz-textúra.webp",
    href: "/vaszonkepek/kategoria/absztrakt",
    gridClass: "md:col-span-3 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 50vw, 610px",
    alt: "Modern absztrakt vászonképek",
  },
  {
    title: "Japán tájkép",
    subtitle: "Keleti harmónia és lenyűgöző tájak",
    image: "/images/japan-textúra.png",
    href: "/vaszonkepek/kategoria/japan-tajkep",
    gridClass: "md:col-span-2 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 33vw, 400px",
    alt: "Japán tájképes vászonképek",
  },
  {
    title: "Spirituális képek",
    subtitle: "Belső harmónia és inspiráló motívumok",
    image: "/images/joga-textúra.png",
    href: "/vaszonkepek/kategoria/spiritualis-kepek",
    gridClass: "md:col-span-2 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 33vw, 400px",
    alt: "Spirituális és inspiráló vászonképek",
  },
  {
    title: "Minimalista",
    subtitle: "Letisztult formák és időtálló elegancia",
    image: "/images/minimalista-textúra.jpeg",
    href: "/vaszonkepek/kategoria/minimalista",
    gridClass: "md:col-span-2 h-[350px]",
    sizes: "(max-width: 767px) 100vw, (max-width: 1280px) 33vw, 400px",
    alt: "Letisztult minimalista vászonképek",
  },
];

export default function Categories() {
  return (
    <section
      id="kategoriak"
      aria-labelledby="categories-heading"
      className="relative bg-[#fdfbf9] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6">

        {/* EREDETI FEJLÉC */}

        <div className="mb-12">

          <span className="text-[11px] font-black uppercase tracking-[0.3em] text-[#d17d58] opacity-80">
            Kategóriák
          </span>

          <h2
            id="categories-heading"
            className="mt-3 text-3xl font-bold italic tracking-tight text-[#2a211d] md:text-4xl"
          >
            Válogass stílus szerint
          </h2>

        </div>

        {/* KATEGÓRIA GRID */}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-6">

          {items.map((item) => (

            <Link
              key={item.href}
              href={item.href}
              aria-label={`${item.alt} megtekintése`}
              className={`group relative flex flex-col overflow-hidden rounded-[40px] bg-[#2a211d] transition-all duration-500 ease-in-out hover:shadow-2xl ${item.gridClass}`}
            >

              {/* OPTIMALIZÁLT KATEGÓRIAKÉP */}

              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes={item.sizes}
                loading="lazy"
                className="object-cover opacity-95 brightness-[0.8] saturate-[0.8] transition duration-700 ease-out group-hover:scale-110 group-hover:opacity-100 group-hover:brightness-100 group-hover:saturate-100"
              />

              {/* EREDETI OVERLAY */}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-50"
              />

              {/* KATEGÓRIA TARTALMA */}

              <div className="relative z-10 mt-auto p-10 transition-transform duration-500 group-hover:-translate-y-2">

                <div className="max-w-md">

                  <h3 className="text-2xl font-bold tracking-tight text-white drop-shadow-lg md:text-3xl">

                    {item.title}

                  </h3>

                  <p className="mt-2 text-sm font-medium leading-relaxed text-white/90 drop-shadow-md">

                    {item.subtitle}

                  </p>

                </div>

                {/* KATEGÓRIA MEGTEKINTÉSE */}

                <div className="mt-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">

                  <span>Megnézem</span>

                  <svg
                    aria-hidden="true"
                    className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >

                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />

                  </svg>

                </div>

              </div>

            </Link>

          ))}

        </div>

      </div>
    </section>
  );
}

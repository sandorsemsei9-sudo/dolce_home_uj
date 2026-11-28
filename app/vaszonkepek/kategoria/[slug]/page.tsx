
import type { Metadata } from "next";
import { Suspense, cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

import Navbar from "../../../components/navbar";
import Footer from "../../../components/footer";

import ProductCollectionClient from "../../ProductCollectionClient";

const BASE_URL = "https://www.dolce-home.hu";
const ITEMS_PER_PAGE = 12;

type SearchParams = {
  page?: string | string[];
  orientation?: string | string[];
  sort?: string | string[];
};

type Props = {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<SearchParams>;
};

type CategorySeo = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  h2: string;
  text1: string;
  text2: string;
};

// EGYEDI SEO TARTALOM MINDEN KATEGÓRIÁHOZ

const categorySeo: Record<string, CategorySeo> = {
  allatvilag: {
    title:
      "Állatos vászonképek – Elegáns állatmotívumok",

    description:
      "Állatos vászonképek nappaliba, hálószobába és irodába. Látványos állatmotívumok prémium művészvásznon, többféle méretben, magyar gyártással.",

    h1: "Állatos vászonképek",

    intro:
      "Fedezd fel az állatvilág szépségét a Dolce Home állatos vászonképeivel! A természet erejét és az állatok különleges karakterét megjelenítő faliképek egyedi hangulatot teremtenek otthonodban.",

    h2: "Állatos faliképek modern otthonokba",

    text1:
      "Az állatos vászonképek karakteres megjelenésükkel a nappali, a hálószoba vagy akár az iroda meghatározó dekorációi lehetnek. Az állatmotívumok természetközeli hangulatot teremtenek, miközben modern és elegáns enteriőrökbe is jól illeszkednek.",

    text2:
      "Egy nagy méretű állatos vászonkép önálló dekorációként is látványos, míg kisebb képekből harmonikus fali kompozíció alakítható ki. Válaszd az otthonod színeihez és berendezéséhez illő motívumot.",
  },

  termeszet: {
    title:
      "Természeti vászonképek és tájképek",

    description:
      "Természeti vászonképek és gyönyörű tájképek otthonodba. Nyugodt, természetközeli faldekoráció prémium művészvásznon, többféle méretben.",

    h1: "Természeti vászonképek és tájképek",

    intro:
      "Hozd közelebb a természet szépségét otthonodhoz! Természeti vászonképeink és tájképeink harmonikus hangulatot teremtenek, és különleges vizuális élménnyel gazdagítják a lakóteret.",

    h2: "Természetközeli faldekoráció nappaliba és hálószobába",

    text1:
      "A természetet ábrázoló vászonképek ideális választást jelentenek, ha nyugodt, harmonikus környezetet szeretnél kialakítani. A tájképek természetes színvilága könnyen összehangolható a fa bútorokkal és a világos lakberendezési elemekkel.",

    text2:
      "Egy panoráma tájkép a kanapé felett tágasabb hatást kelthet, míg egy kisebb természeti motívum a hálószobában is kellemes dekoráció lehet. Kollekciónk különböző méretei segítenek megtalálni az adott falfelülethez illő vászonképet.",
  },

  gyerekszoba: {
    title:
      "Gyerekszobai vászonképek és falidekoráció",

    description:
      "Vidám és szerethető gyerekszobai vászonképek többféle méretben. Dekoráld gyermeked szobáját prémium, vakrámára feszített faliképekkel.",

    h1: "Gyerekszobai vászonképek",

    intro:
      "Tedd barátságosabbá és hangulatosabbá gyermeked szobáját a Dolce Home gyerekszobai vászonképeivel! Kedves motívumok és játékos kompozíciók a mindennapok örömteli pillanataihoz.",

    h2: "Vidám vászonképek babaszobába és gyerekszobába",

    text1:
      "A gyerekszobai faldekoráció segít személyessé és otthonossá tenni a gyermekek környezetét. A megfelelően kiválasztott vászonkép kiegészítheti a szoba színeit, bútorait és mesés hangulatát.",

    text2:
      "A kisebb vászonképek jól kombinálhatók egymással, így egyedi képfalat is kialakíthatsz. A faliképek többféle méretben rendelhetők, és megfelelő rögzítéssel könnyen elhelyezhetők a gyerekszobában.",
  },

  varosok: {
    title:
      "Városi vászonképek – Modern városképek",

    description:
      "Modern városi vászonképek és hangulatos városképek nappaliba vagy irodába. Prémium faldekoráció művészvásznon, többféle méretben.",

    h1: "Városi vászonképek és városképek",

    intro:
      "Fedezd fel a városi élet különleges hangulatát! A Dolce Home városi vászonképei az építészet, az utazás és a modern nagyvárosok világát hozzák el otthonodba.",

    h2: "Modern városi faliképek és építészeti motívumok",

    text1:
      "A városképek különösen jól illenek a modern, loft és indusztriális stílusú enteriőrökhöz. Az építészeti részletek és városi motívumok karakteres megjelenést kölcsönöznek a nappalinak, dolgozószobának vagy irodának.",

    text2:
      "Egy nagyméretű városi vászonkép látványos központi eleme lehet a helyiségnek. Ha szereted az utazást és a városi környezet hangulatát, ezekkel a faliképekkel személyesebbé teheted otthonodat.",
  },

  absztrakt: {
    title:
      "Absztrakt vászonképek – Modern faldekoráció",

    description:
      "Modern absztrakt vászonképek nappaliba és hálószobába. Művészi kompozíciók, elegáns színek, prémium művészvászon és többféle méret.",

    h1: "Absztrakt vászonképek",

    intro:
      "Fedezd fel a modern művészet világát prémium absztrakt vászonképeinkkel! Különleges formák, harmonikus színek és művészi kompozíciók, amelyek egyedi karaktert adnak otthonodnak.",

    h2: "Modern absztrakt vászonképek nappaliba",

    text1:
      "Az absztrakt faliképek különösen jól illenek a modern, minimalista és elegáns lakberendezési stílusokhoz. A formák és színek változatos kombinációi lehetővé teszik, hogy a faldekoráció igazodjon a helyiség hangulatához.",

    text2:
      "Egy nagyméretű absztrakt vászonkép a kanapé felett a nappali meghatározó dekorációja lehet. A visszafogott árnyalatok harmonikus összhatást teremtenek, míg a kontrasztos kompozíciók karakteresebbé teszik a teret.",
  },

  "japan-tajkep": {
    title:
      "Japán vászonképek – Japán stílusú tájképek",

    description:
      "Japán stílusú vászonképek és keleti tájképek. Harmonikus, természetközeli faldekoráció modern és japandi enteriőrökbe, többféle méretben.",

    h1: "Japán stílusú vászonképek és tájképek",

    intro:
      "Ismerd meg a japán tájak és a keleti művészet különleges világát! Japán stílusú vászonképeink a természet harmóniáját és a letisztult esztétikát hozzák el otthonodba.",

    h2: "Japán faliképek és japandi lakberendezés",

    text1:
      "A japán stílusú tájképek nyugodt, kiegyensúlyozott hangulatot teremtenek. Különösen jól illeszkednek a japandi, minimalista és természetes anyagokra épülő lakberendezési stílusokhoz.",

    text2:
      "A japán ihletésű vászonképek természetes árnyalatokkal, fa bútorokkal és egyszerű formákkal kombinálva harmonikus enteriőrt alkotnak. Nappaliban és hálószobában egyaránt elegáns faldekorációként használhatók.",
  },

  "spiritualis-kepek": {
    title:
      "Spirituális vászonképek és faliképek",

    description:
      "Spirituális vászonképek a harmónia és a belső nyugalom jegyében. Különleges falidekoráció otthonodba, meditációs térbe vagy jógaszobába.",

    h1: "Spirituális vászonképek",

    intro:
      "Teremts harmonikus és személyes környezetet a Dolce Home spirituális vászonképeivel! A különleges motívumok a nyugalom, az egyensúly és az elmélyülés hangulatát idézik.",

    h2: "Spirituális falidekoráció a harmonikus otthonért",

    text1:
      "A spirituális vászonképek olyan dekorációs elemek, amelyek személyes jelentést és különleges hangulatot adhatnak a helyiségnek. Jól illenek nyugodt lakóterekhez, meditációs sarkokhoz és jógaszobákhoz.",

    text2:
      "A megfelelően kiválasztott spirituális falikép harmonikusan egészítheti ki a természetes anyagokat, a visszafogott színeket és a letisztult berendezést. Többféle méret közül választhatsz a rendelkezésre álló falfelülethez.",
  },

  minimalista: {
    title:
      "Minimalista vászonképek – Letisztult faliképek",

    description:
      "Minimalista vászonképek modern, skandináv és japandi otthonokba. Letisztult formák, harmonikus színek és prémium művészvászon több méretben.",

    h1: "Minimalista vászonképek",

    intro:
      "A kevesebb néha több. Fedezd fel letisztult minimalista vászonképeinket, amelyek visszafogott eleganciával és harmonikus megjelenéssel egészítik ki otthonod berendezését.",

    h2: "Letisztult faliképek modern és skandináv otthonokba",

    text1:
      "A minimalista vászonképek egyszerű formavilágukkal és kiegyensúlyozott kompozícióikkal jól illeszkednek a modern, skandináv és japandi enteriőrökhöz. Ideális választást jelentenek, ha elegáns, vizuálisan nyugodt környezetet szeretnél kialakítani.",

    text2:
      "Egy nagyméretű minimalista vászonkép önmagában is elegáns dekoráció lehet, míg több kisebb kép egységes kompozíciót alkothat. A visszafogott színvilág könnyen kombinálható természetes fa bútorokkal és semleges árnyalatokkal.",
  },
};

// TARTALÉK SEO ÚJ KATEGÓRIÁKHOZ

function getSeo(
  slug: string,
  name: string
): CategorySeo {
  if (categorySeo[slug]) {
    return categorySeo[slug];
  }

  const heading = /vászonképek?$/i.test(name)
    ? name
    : `${name} – Vászonképek`;

  return {
    title: heading,

    description:
      `Fedezd fel a Dolce Home ${name.toLowerCase()} kollekcióját! Prémium vászonképek és modern faldekoráció többféle méretben.`,

    h1: heading,

    intro:
      `Válogass a Dolce Home ${name.toLowerCase()} kollekciójának prémium vászonképei között, és találd meg az otthonodhoz illő faldekorációt.`,

    h2: `${heading} otthonod stílusához`,

    text1:
      "Vászonképeink modern és elegáns faldekorációként személyesebbé teszik otthonodat.",

    text2:
      "A különböző méretek és formátumok segítségével könnyen megtalálhatod a helyiséghez illő képet.",
  };
}

// URL PARAMÉTEREK

function first(value?: string | string[]) {
  return Array.isArray(value)
    ? value[0]
    : value;
}

function getPage(params: SearchParams) {
  const value = Number(first(params.page));

  return Number.isFinite(value) && value > 0
    ? Math.max(1, Math.floor(value))
    : 1;
}

function hasFilters(params: SearchParams) {
  const orientation = first(params.orientation);
  const sort = first(params.sort);

  return Boolean(
    (orientation && orientation !== "all") ||
    (sort && sort !== "default")
  );
}

function getCategoryUrl(
  slug: string,
  page = 1
) {
  return `${BASE_URL}/vaszonkepek/kategoria/${slug}${
    page > 1 ? `?page=${page}` : ""
  }`;
}

// ADATBÁZIS LEKÉRDEZÉS
// CACHE: AZONOS KÉRÉSEN BELÜL NEM KÉRJÜK LE KÉTSZER

const getCategoryData = cache(
  async (slug: string) => {
    const supabase = await createClient();

    // ÖSSZES KATEGÓRIA

    const {
      data: categories,
      error: categoryError,
    } = await supabase
      .from("categories")
      .select("id, name, slug")
      .order("name", {
        ascending: true,
      });

    if (categoryError) {
      console.error(
        "Kategória hiba:",
        categoryError.message
      );

      throw new Error(
        "A kategóriák betöltése sikertelen."
      );
    }

    // AZ ADATBÁZISBAN TÁROLT SLUG HASZNÁLATA

    const category = (categories || []).find(
      (category: any) =>
        category.slug === slug
    );

    if (!category) {
      return null;
    }

    // KATEGÓRIA KAPCSOLATOK

    const {
      data: relations,
      error: relationError,
    } = await supabase
      .from("product_categories")
      .select("product_id")
      .eq("category_id", category.id);

    if (relationError) {
      console.error(
        "Kapcsolat hiba:",
        relationError.message
      );

      throw new Error(
        "A kategória termékeinek betöltése sikertelen."
      );
    }

    const productIds = (relations || []).map(
      (relation: any) =>
        relation.product_id
    );

    if (productIds.length === 0) {
      return {
        category,
        categories: categories || [],
        products: [],
      };
    }

    // TERMÉKEK LEKÉRDEZÉSE

    const {
      data: products,
      error: productsError,
    } = await supabase
      .from("products")
      .select(`
        *,
        product_variants(*)
      `)
      .in("id", productIds)
      .order("position", {
        ascending: true,
      });

    if (productsError) {
      console.error(
        "Termék hiba:",
        productsError.message
      );

      throw new Error(
        "A termékek betöltése sikertelen."
      );
    }

    const processedProducts = (products || []).map(
      (product: any) => {
        const prices =
          product.product_variants
            ?.map((variant: any) =>
              Number(variant.price)
            )
            .filter((price: number) =>
              Number.isFinite(price)
            ) || [];

        return {
          ...product,

          display_price:
            prices.length > 0
              ? Math.min(...prices)
              : 0,

          display_category: category.name,
        };
      }
    );

    return {
      category,
      categories: categories || [],
      products: processedProducts,
    };
  }
);

// AKTUÁLIS TERMÉKLISTA

function getVisibleProducts(
  products: any[],
  params: SearchParams
) {
  const orientation =
    first(params.orientation) || "all";

  const sort =
    first(params.sort) || "default";

  const filtered = products.filter(
    (product) =>
      orientation === "all" ||
      product.orientation === orientation
  );

  filtered.sort((a, b) => {
    if (sort === "price-asc") {
      return (
        Number(a.display_price) -
        Number(b.display_price)
      );
    }

    if (sort === "price-desc") {
      return (
        Number(b.display_price) -
        Number(a.display_price)
      );
    }

    if (sort === "name-asc") {
      return a.name.localeCompare(
        b.name,
        "hu"
      );
    }

    return (
      (a.position ?? 0) -
      (b.position ?? 0)
    );
  });

  return filtered;
}

// DINAMIKUS SEO METADATA

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;

  const data = await getCategoryData(slug);

  if (!data) {
    return {
      title: "Kategória nem található",

      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const seo = getSeo(
    slug,
    data.category.name
  );

  const page = getPage(query);

  const filtered = hasFilters(query);

  const visibleProducts = getVisibleProducts(
    data.products,
    query
  );

  const totalPages = Math.max(
    1,
    Math.ceil(
      visibleProducts.length / ITEMS_PER_PAGE
    )
  );

  const indexable =
    !filtered &&
    page <= totalPages &&
    data.products.length > 0;

  const title =
    page > 1
      ? `${seo.title} – ${page}. oldal`
      : seo.title;

  const description =
    page > 1
      ? `${seo.description} ${page}. oldal.`
      : seo.description;

  const url = getCategoryUrl(slug, page);

  return {
    title,
    description,

    alternates: indexable
      ? {
          canonical: url,
        }
      : {},

    robots: {
      index: indexable,
      follow: true,

      googleBot: {
        index: indexable,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      title: `${title} | Dolce Home`,
      description,
      url,
      siteName: "Dolce Home",
      locale: "hu_HU",
      type: "website",
    },
  };
}

// KATEGÓRIAOLDAL

export default async function CategoryPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const query = await searchParams;

  const data = await getCategoryData(slug);

  if (!data) {
    notFound();
  }

  const {
    category,
    categories,
    products,
  } = data;

  const seo = getSeo(slug, category.name);

  const page = getPage(query);

  const visibleProducts = getVisibleProducts(
    products,
    query
  );

  const totalPages = Math.max(
    1,
    Math.ceil(
      visibleProducts.length / ITEMS_PER_PAGE
    )
  );

  // NEM LÉTEZŐ LAPOZÁSI OLDAL

  if (page > totalPages) {
    notFound();
  }

  const pageProducts = visibleProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const url = getCategoryUrl(slug, page);

  // COLLECTIONPAGE JSON-LD

  const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",

    name:
      page > 1
        ? `${seo.h1} – ${page}. oldal`
        : seo.h1,

    description: seo.description,

    url,

    mainEntity: {
      "@type": "ItemList",

      numberOfItems: pageProducts.length,

      itemListElement: pageProducts.map(
        (product: any, index: number) => ({
          "@type": "ListItem",

          position: index + 1,

          name: product.name,

          url: `${BASE_URL}/vaszonkepek/${product.slug}`,

          image:
            product.cover_image || undefined,
        })
      ),
    },
  };

  // BREADCRUMB JSON-LD

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",

    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Főoldal",
        item: BASE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Vászonképek",
        item: `${BASE_URL}/vaszonkepek`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: seo.h1,
        item: getCategoryUrl(slug),
      },
      ...(page > 1
        ? [
            {
              "@type": "ListItem",
              position: 4,
              name: `${page}. oldal`,
              item: url,
            },
          ]
        : []),
    ],
  };

  return (
    <>
      {/* STRUKTURÁLT ADATOK */}

      {!hasFilters(query) &&
        pageProducts.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                collectionPageJsonLd
              ).replace(/</g, "\\u003c"),
            }}
          />
        )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd
          ).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <main className="min-h-screen bg-[#fdfbf9] text-[#2a211d]">

        {/* HERO */}

        <section className="border-b border-[#efebe6] bg-[#f8f3ef]/30 pb-14 pt-28 md:pb-20 md:pt-36">

          <div className="mx-auto max-w-7xl px-6">

            {/* MORZSAMENÜ */}

            <nav
              aria-label="Morzsamenü"
              className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#8a7f76]"
            >

              <Link
                href="/"
                className="hover:text-[#d17d58]"
              >
                Főoldal
              </Link>

              <span aria-hidden="true">/</span>

              <Link
                href="/vaszonkepek"
                className="hover:text-[#d17d58]"
              >
                Vászonképek
              </Link>

              <span aria-hidden="true">/</span>

              <span className="font-medium text-[#2a211d]">
                {category.name}
              </span>

              {page > 1 && (
                <>
                  <span aria-hidden="true">
                    /
                  </span>

                  <span>
                    {page}. oldal
                  </span>
                </>
              )}

            </nav>

            <p className="mb-4 text-[11px] font-black uppercase tracking-[0.3em] text-[#d17d58]">
              Dolce Home kollekció
            </p>

            <h1 className="max-w-4xl text-4xl font-bold italic leading-tight tracking-tight md:text-6xl">
              {seo.h1}
            </h1>

            <p className="mt-6 max-w-3xl text-sm leading-7 text-[#7a665c] md:text-base">
              {seo.intro}
            </p>

          </div>

        </section>

        {/* TERMÉKLISTA */}

        <Suspense
          fallback={
            <div className="flex h-64 items-center justify-center">

              <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#d17d58] border-t-transparent" />

            </div>
          }
        >
          <ProductCollectionClient
            products={products}
            categories={categories}
            activeCategoryName={category.name}
          />
        </Suspense>

        {/* EGYEDI KATEGÓRIA SEO SZÖVEG */}

        <section className="border-t border-[#efebe6] bg-[#f8f3ef]/40 py-16">

          <div className="mx-auto max-w-4xl px-6">

            <h2 className="text-2xl font-bold italic md:text-3xl">
              {seo.h2}
            </h2>

            <p className="mt-6 leading-7 text-[#7a665c]">
              {seo.text1}
            </p>

            <p className="mt-5 leading-7 text-[#7a665c]">
              {seo.text2}
            </p>

          </div>

        </section>

        {/* TERMÉKELŐNYÖK ÉS TECHNIKAI RÉSZLETEK */}

        <section className="border-t border-[#efebe6] bg-[#fdfbf9] py-16 md:py-20">

          <div className="mx-auto max-w-4xl px-6">

            <h2 className="mb-8 text-2xl font-bold italic text-[#2a211d] md:text-3xl">
              Prémium minőségű Dolce Home vászonképek
            </h2>

            <div className="grid gap-8 md:grid-cols-2">

              {/* MIÉRT VÁLASSZ */}

              <div className="space-y-5">

                <h3 className="text-xl font-bold text-[#2a211d]">
                  Miért válassz vászonképet?
                </h3>

                <ul className="space-y-3 text-sm leading-relaxed text-[#7a665c]">

                  <li className="flex items-start gap-2">
                    <span>✔️</span>

                    <span>
                      <strong>
                        Modern és időtálló faldekoráció
                      </strong>
                    </span>
                  </li>

                  <li className="flex items-start gap-2">
                    <span>✔️</span>

                    <span>
                      <strong>
                        Többféle méretben rendelhető
                      </strong>
                    </span>
                  </li>

                  <li className="flex items-start gap-2">
                    <span>✔️</span>

                    <span>
                      <strong>
                        Magyar gyártás
                      </strong>
                    </span>
                  </li>

                  <li className="flex items-start gap-2">
                    <span>✔️</span>

                    <span>
                      <strong>
                        Kész állapotban, külön keretezés nélkül kihelyezhető
                      </strong>
                    </span>
                  </li>

                  <li className="flex items-start gap-2">
                    <span>✔️</span>

                    <span>
                      <strong>
                        Gondos csomagolás és országos szállítás
                      </strong>
                    </span>
                  </li>

                </ul>

              </div>

              {/* TECHNIKAI RÉSZLETEK */}

              <div className="rounded-3xl border border-[#efebe6] bg-white p-6 shadow-sm">

                <h3 className="text-xl font-bold text-[#2a211d]">
                  Technikai részletek
                </h3>

                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#7a665c]">

                  <li>
                    <strong>Anyag:</strong>{" "}
                    360 g/m² pamut művészvászon
                  </li>

                  <li>
                    <strong>Keret:</strong>{" "}
                    2 cm vastag fenyőfa vakráma
                  </li>

                  <li>
                    <strong>Nyomtatás:</strong>{" "}
                    Tartós, részletgazdag nyomat
                  </li>

                  <li>
                    <strong>Felszerelés:</strong>{" "}
                    Falra akasztható
                  </li>

                </ul>

              </div>

            </div>

            {/* BELSŐ LINKELÉS */}

            <div className="mt-12 border-t border-[#efebe6] pt-10">

              <h2 className="mb-6 text-xl font-bold text-[#2a211d]">
                Fedezd fel további vászonkép kollekcióinkat
              </h2>

              <div className="flex flex-wrap gap-3">

                {categories
                  .filter(
                    (item: any) =>
                      item.slug !== slug &&
                      item.slug
                  )
                  .map((item: any) => (
                    <Link
                      key={item.id}
                      href={`/vaszonkepek/kategoria/${item.slug}`}
                      className="rounded-full border border-[#efebe6] bg-white px-5 py-3 text-xs font-medium text-[#7a665c] transition-all hover:border-[#d17d58] hover:text-[#d17d58]"
                    >
                      {
                        getSeo(
                          item.slug,
                          item.name
                        ).h1
                      }
                    </Link>
                  ))}

              </div>

              <Link
                href="/vaszonkepek"
                className="mt-8 inline-block rounded-full bg-[#2a211d] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-[#d17d58]"
              >
                Összes vászonkép
              </Link>

            </div>

          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}


import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

import Navbar from "../components/navbar";
import Footer from "../components/footer";

import ProductCollectionClient from "./ProductCollectionClient";

type SearchParams = {
  page?: string | string[];
  orientation?: string | string[];
  sort?: string | string[];
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

const baseUrl = "https://www.dolce-home.hu";
const pagePath = "/vaszonkepek";

const pageTitle =
  "Vászonképek – Modern és prémium faliképek";

const description =
  "Prémium vászonképek és modern faliképek nappaliba, hálószobába és irodába. Magyar gyártás, pamut művészvászon, többféle méret és gyors szállítás.";

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function getPage(params: SearchParams) {
  const value = Number(first(params.page));

  return Number.isFinite(value) && value > 0
    ? Math.max(1, Math.floor(value))
    : 1;
}

function getPageUrl(page: number) {
  return `${baseUrl}${pagePath}${
    page > 1 ? `?page=${page}` : ""
  }`;
}

function hasFilters(params: SearchParams) {
  const orientation = first(params.orientation);
  const sort = first(params.sort);

  return Boolean(
    (orientation && orientation !== "all") ||
    (sort && sort !== "default")
  );
}

// DINAMIKUS SEO METADATA

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const params = await searchParams;

  const page = getPage(params);
  const filtered = hasFilters(params);

  const title =
    page > 1
      ? `${pageTitle} – ${page}. oldal`
      : pageTitle;

  const canonical = getPageUrl(page);

  return {
    title,
    description,

    alternates: filtered
      ? {}
      : {
          canonical,
        },

    robots: {
      index: !filtered,
      follow: true,

      googleBot: {
        index: !filtered,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      title: `${title} | Dolce Home`,
      description,
      url: canonical,
      siteName: "Dolce Home",
      locale: "hu_HU",
      type: "website",
    },
  };
}

export default async function VaszonkepekPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const requestedPage = getPage(params);

  const supabase = await createClient();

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
    .order("position", {
      ascending: true,
    });

  if (productsError) {
    console.error(
      "Termék lekérdezési hiba:",
      productsError.message
    );
  }

  // KATEGÓRIA KAPCSOLATOK

  const {
    data: relations,
    error: relationsError,
  } = await supabase
    .from("product_categories")
    .select(
      "product_id, category_id, categories(name)"
    );

  if (relationsError) {
    console.error(
      "Kategória kapcsolat hiba:",
      relationsError.message
    );
  }

  // KATEGÓRIÁK LEKÉRDEZÉSE

  const {
    data: categories,
    error: categoriesError,
  } = await supabase
    .from("categories")
    .select("id, name")
    .order("name", {
      ascending: true,
    });

  if (categoriesError) {
    console.error(
      "Kategória lekérdezési hiba:",
      categoriesError.message
    );
  }

  // TERMÉKEK FELDOLGOZÁSA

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

      const productCategories = (relations || [])
        .filter(
          (relation: any) =>
            relation.product_id === product.id
        )
        .map(
          (relation: any) =>
            relation.categories?.name
        )
        .filter(Boolean);

      return {
        ...product,
        display_price:
          prices.length > 0
            ? Math.min(...prices)
            : 0,

        display_category:
          productCategories[0] || "Vászonkép",

        all_categories: productCategories,
      };
    }
  );

  // AKTUÁLIS TERMÉKLISTA A STRUKTURÁLT ADATOKHOZ

  const orientation =
    first(params.orientation) || "all";

  const sort =
    first(params.sort) || "default";

  const visibleProducts = processedProducts.filter(
    (product: any) =>
      orientation === "all" ||
      product.orientation === orientation
  );

  visibleProducts.sort((a: any, b: any) => {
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
      return a.name.localeCompare(b.name, "hu");
    }

    return (
      (a.position ?? 0) -
      (b.position ?? 0)
    );
  });

  const itemsPerPage = 12;

  const totalPages = Math.max(
    1,
    Math.ceil(
      visibleProducts.length / itemsPerPage
    )
  );

  // NEM LÉTEZŐ LAPOZÁSI OLDALAK

  if (
    !productsError &&
    requestedPage > totalPages
  ) {
    notFound();
  }

  const page = Math.min(
    requestedPage,
    totalPages
  );

  const pageProducts = visibleProducts.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  // COLLECTIONPAGE ÉS ITEMLIST JSON-LD

  const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",

    name:
      page > 1
        ? `${pageTitle} – ${page}. oldal`
        : pageTitle,

    description,

    url: getPageUrl(page),

    mainEntity: {
      "@type": "ItemList",

      numberOfItems: pageProducts.length,

      itemListElement: pageProducts.map(
        (product: any, index: number) => ({
          "@type": "ListItem",

          position: index + 1,

          name: product.name,

          url: `${baseUrl}/vaszonkepek/${product.slug}`,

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
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Vászonképek",
        item: `${baseUrl}/vaszonkepek`,
      },
    ],
  };

  return (
    <>
      {/* STRUKTURÁLT ADATOK */}

      {!hasFilters(params) && (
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

        <section className="relative overflow-hidden pb-16 pt-24 md:pb-24 md:pt-32">

          <div className="pointer-events-none absolute inset-0 bg-[#f8f3ef]/30" />

          <div className="relative mx-auto max-w-7xl px-6">

            <p className="mb-4 text-[11px] font-black uppercase tracking-[0.3em] text-[#d17d58]">
              Dolce Home Kollekció
            </p>

            <h1 className="max-w-5xl text-4xl font-bold italic leading-tight tracking-tight text-[#2a211d] md:text-6xl">
              Vászonképek – Modern és prémium faliképek
            </h1>

            <p className="mt-6 max-w-3xl text-sm leading-7 text-[#7a665c] md:text-base">
              Fedezd fel a Dolce Home prémium{" "}
              <strong>vászonkép</strong> kínálatát!
              Válogass modern absztrakt minták,
              természetközeli tájképek, hangulatos
              városi vászonképek, elegáns virágos
              dekorációk és gyerekszobai vászonképek
              közül. Minden vászonképünk vakrámára
              feszítve, azonnal felakasztható
              állapotban érkezik.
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
            products={processedProducts}
            categories={categories || []}
          />
        </Suspense>

        {/* SEO SZEKCIÓ */}

        <section className="border-t border-[#efebe6] bg-[#f8f3ef]/40 py-20">

          <div className="mx-auto max-w-5xl space-y-10 px-6">

            <div className="space-y-6 text-sm leading-relaxed text-[#7a665c] md:text-base">

              <h2 className="text-2xl font-bold italic tracking-tight text-[#2a211d] md:text-3xl">
                Prémium vászonképek nappaliba,
                hálószobába és irodába
              </h2>

              <p>
                A{" "}
                <Link href="/">
                  <strong>
                    Dolce Home vászonképek
                  </strong>
                </Link>{" "}
                tökéletes megoldást nyújtanak, ha
                stílusos és tartós faldekorációval
                szeretnéd szebbé tenni otthonodat.
                Legyen szó a nappali központi
                faláról, a hálószoba megnyugtató
                hangulatáról vagy az iroda modern
                megjelenéséről, kollekciónkban
                megtalálod a hozzád illő
                műalkotást.
              </p>

              <p>
                Kínálatunkban megtalálhatók az{" "}
                <Link href="/vaszonkepek/kategoria/absztrakt">
                  <strong>
                    absztrakt vászonképek
                  </strong>
                </Link>
                , a{" "}
                <Link href="/vaszonkepek/kategoria/termeszet">
                  <strong>
                    természeti és tájképes vászonképek
                  </strong>
                </Link>
                , a{" "}
                <Link href="/vaszonkepek/kategoria/varosok">
                  <strong>
                    városi vászonképek
                  </strong>
                </Link>
                , az elegáns{" "}
                <Link href="/vaszonkepek/kategoria/allatvilag">
                  <strong>
                    állatos faliképek
                  </strong>
                </Link>
                , valamint a{" "}
                <Link href="/vaszonkepek/kategoria/gyerekszoba">
                  <strong>
                    gyerekszobai vászonképek
                  </strong>
                </Link>{" "}
                és a több részes triptichon
                összeállítások. Minden termékünk
                prémium művészvászonra készül,
                így otthonod különböző
                helyiségeihez könnyedén
                megtalálhatod a megfelelő
                stílust.
              </p>

              <p className="font-medium text-[#2a211d]">
                Vászonképeink kiváló minőségű
                pamut művészvászonra készülnek,
                amelyet stabil fenyőfa
                vakrámára feszítünk.
              </p>

            </div>

            <div className="grid gap-8 border-t border-[#efebe6] pt-8 md:grid-cols-2">

              <div>

                <h3 className="mb-5 text-xl font-bold text-[#2a211d]">
                  Miért válaszd a Dolce Home vászonképeket?
                </h3>

                <ul className="space-y-3 text-sm text-[#7a665c]">

                  <li>
                    ✔️{" "}
                    <strong>
                      Prémium anyaghasználat:
                    </strong>{" "}
                    360 g/m² pamut művészvászon
                  </li>

                  <li>
                    ✔️{" "}
                    <strong>
                      Vakrámára feszítve:
                    </strong>{" "}
                    Stabil fenyőfa keret,
                    azonnal felakasztható
                  </li>

                  <li>
                    ✔️{" "}
                    <strong>
                      Többféle méretben:
                    </strong>{" "}
                    A kisebb méretektől a nagy
                    méretű faliképekig
                  </li>

                  <li>
                    ✔️{" "}
                    <strong>
                      Magyar termék:
                    </strong>{" "}
                    Hazai gyártás és gyors
                    szállítás
                  </li>

                </ul>

              </div>

              <div className="rounded-3xl border border-[#efebe6] bg-white p-6 shadow-sm">

                <h3 className="mb-4 text-xl font-bold text-[#2a211d]">
                  Vászonkép rendelés egyszerűen
                </h3>

                <p className="text-sm text-[#7a665c] leading-relaxed">
                  Böngéssz a kategóriák között,
                  válaszd ki a számodra megfelelő
                  méretet, és rendeld meg kedvenc
                  faliképedet pár kattintással.
                  A képeket gondosan csomagolva
                  szállítjuk, hogy sértetlenül
                  érkezzenek meg hozzád.
                </p>

              </div>

            </div>

          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}

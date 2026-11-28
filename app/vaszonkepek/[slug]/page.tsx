
import type { Metadata } from "next";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import TermekAdatlapClient from "./TermekAdatlapClient";
import { notFound } from "next/navigation";

const BASE_URL = "https://www.dolce-home.hu";

type Props = {
  params: Promise<{ slug: string }>;
};

type CategoryRelation = {
  categories: {
    name: string;
    slug: string;
  } | null;
};

// TERMÉK URL

function getProductUrl(slug: string) {
  return `${BASE_URL}/vaszonkepek/${slug}`;
}

// SEO LEÍRÁS TISZTÍTÁSA

function cleanDescription(text: string) {
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// SEO TITLE

function getProductTitle(name: string) {
  const cleanName = name.trim();

  if (/vászonkép/i.test(cleanName)) {
    return cleanName;
  }

  return `${cleanName} – Vászonkép`;
}

// SEO META DESCRIPTION

function getProductDescription(
  name: string,
  description?: string | null
) {
  const fallback =
    `${name} – Prémium vászonkép többféle méretben, fenyőfa vakrámára feszítve. Magyar gyártás és országos szállítás.`;

  const text =
    cleanDescription(description || "") ||
    fallback;

  if (text.length <= 160) {
    return text;
  }

  const shortened = text.slice(0, 157);
  const lastSpace = shortened.lastIndexOf(" ");

  return `${lastSpace > 100
    ? shortened.slice(0, lastSpace)
    : shortened}…`;
}

// KÉPEK ABSZOLÚT URL-JE

function getImageUrl(
  image?: string | null
): string | undefined {
  if (!image) {
    return undefined;
  }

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

// TERMÉK LEKÉRDEZÉSE CACHE HASZNÁLATÁVAL

const getProduct = cache(
  async (slug: string) => {
    const supabase = await createClient();

    const {
      data: product,
      error: productError,
    } = await supabase
      .from("products")
      .select(`
        id,
        name,
        description,
        cover_image,
        orientation,
        texture_image,
        texture_image_2,
        texture_image_3,
        parts_count,
        slug,
        hover_image
      `)
      .eq("slug", slug)
      .maybeSingle();

    if (productError) {
      console.error(
        "Supabase termék lekérdezési hiba:",
        productError.message
      );

      throw new Error(
        "A termék betöltése sikertelen."
      );
    }

    return product;
  }
);

// DINAMIKUS SEO METADATA

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const title = getProductTitle(
    product.name
  );

  const description =
    getProductDescription(
      product.name,
      product.description
    );

  const productUrl = getProductUrl(slug);

  const coverImage = getImageUrl(
    product.cover_image
  );

  return {
    title,

    description,

    alternates: {
      canonical: productUrl,
    },

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      title: `${title} | Dolce Home`,

      description,

      url: productUrl,

      siteName: "Dolce Home",

      locale: "hu_HU",

      type: "website",

      ...(coverImage
        ? {
            images: [
              {
                url: coverImage,
                alt: product.name,
              },
            ],
          }
        : {}),
    },
  };
}

// TERMÉKOLDAL

export default async function Page({
  params,
}: Props) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const supabase = await createClient();

  // KATEGÓRIA ÉS TERMÉKVÁLTOZATOK
  // PÁRHUZAMOS LEKÉRDEZÉS

  const [
    {
      data: pcData,
      error: categoryError,
    },
    {
      data: allVariants,
      error: variantsError,
    },
  ] = await Promise.all([
    supabase
      .from("product_categories")
      .select("categories(name, slug)")
      .eq("product_id", product.id),

    supabase
      .from("product_variants")
      .select("*")
      .eq("product_id", product.id)
      .order("price", {
        ascending: true,
      }),
  ]);

  if (categoryError) {
    console.error(
      "Kategória lekérdezési hiba:",
      categoryError.message
    );
  }

  if (variantsError) {
    console.error(
      "Termékváltozat lekérdezési hiba:",
      variantsError.message
    );
  }

  const firstCategory =
    pcData?.[0] as unknown as
      | CategoryRelation
      | undefined;

  const categoryName =
    firstCategory?.categories?.name ||
    "Vászonkép";

  const categorySlug =
    firstCategory?.categories?.slug;

  // EREDETI TERMÉK OBJEKTUM

  const productWithCategory = {
    ...product,

    categories: {
      name: categoryName,
    },
  };

  const variants = allVariants || [];

  const productUrl = getProductUrl(slug);

  // VALÓDI TERMÉKÁRAK

  const validPrices = variants
    .map((variant) => Number(variant.price))
    .filter(
      (price) =>
        Number.isFinite(price) &&
        price > 0
    );

  const lowestPrice =
    validPrices.length > 0
      ? Math.min(...validPrices)
      : null;

  // SZÁLLÍTÁSI DÍJ
  // 25 000 FT-TÓL INGYENES

  const shippingFee =
    lowestPrice !== null &&
    lowestPrice >= 25000
      ? 0
      : 1990;

  // TERMÉKKÉPEK A GOOGLE SZÁMÁRA

  const productImages = [
    ...new Set(
      [
        getImageUrl(product.cover_image),
        getImageUrl(product.hover_image),
      ].filter(
        (image): image is string =>
          Boolean(image)
      )
    ),
  ];

  const productDescription =
    cleanDescription(
      product.description || ""
    ) ||
    `${product.name} prémium minőségű vászonkép többféle méretben, fenyőfa vakrámára feszítve.`;

  // PRODUCT JSON-LD
  // GOOGLE MERCHANT CENTER
  // GOOGLE SHOPPING

  const productJsonLd = {
    "@context": "https://schema.org",

    "@type": "Product",

    "@id": `${productUrl}#product`,

    name: product.name,

    url: productUrl,

    description: productDescription,

    image: productImages,

    sku: product.slug || `DH-${product.id}`,

    brand: {
      "@type": "Brand",
      name: "Dolce Home",
    },

    category: categoryName,

    material:
      "Művészvászon és fenyőfa vakráma",

    ...(lowestPrice !== null
      ? {
          offers: {
            "@type": "Offer",

            "@id": `${productUrl}#offer`,

            url: productUrl,

            price: lowestPrice,

            priceCurrency: "HUF",

            availability:
              "https://schema.org/InStock",

            itemCondition:
              "https://schema.org/NewCondition",

            seller: {
              "@type": "Organization",
              name: "Dolce Home",
              url: BASE_URL,
            },

            // SZÁLLÍTÁSI INFORMÁCIÓK

            shippingDetails: {
              "@type":
                "OfferShippingDetails",

              shippingRate: {
                "@type":
                  "MonetaryAmount",

                value: shippingFee,

                currency: "HUF",
              },

              shippingDestination: {
                "@type":
                  "DefinedRegion",

                addressCountry: "HU",
              },

              deliveryTime: {
                "@type":
                  "ShippingDeliveryTime",

                handlingTime: {
                  "@type":
                    "QuantitativeValue",

                  minValue: 1,

                  maxValue: 2,

                  unitCode: "DAY",
                },

                transitTime: {
                  "@type":
                    "QuantitativeValue",

                  minValue: 1,

                  maxValue: 2,

                  unitCode: "DAY",
                },
              },
            },

            // VISSZAKÜLDÉSI SZABÁLYZAT

            hasMerchantReturnPolicy: {
              "@type":
                "MerchantReturnPolicy",

              applicableCountry: "HU",

              returnPolicyCategory:
                "https://schema.org/MerchantReturnFiniteReturnWindow",

              merchantReturnDays: 14,

              returnMethod:
                "https://schema.org/ReturnByMail",

              returnFees:
                "https://schema.org/ReturnShippingFees",
            },
          },
        }
      : {}),
  };

  // BREADCRUMB JSON-LD

  const breadcrumbItems = [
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

    ...(categorySlug
      ? [
          {
            "@type": "ListItem",

            position: 3,

            name: categoryName,

            item:
              `${BASE_URL}/vaszonkepek/kategoria/${categorySlug}`,
          },
        ]
      : []),

    {
      "@type": "ListItem",

      position: categorySlug ? 4 : 3,

      name: product.name,

      item: productUrl,
    },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",

    "@type": "BreadcrumbList",

    itemListElement: breadcrumbItems,
  };

  return (
    <>
      {/* PRODUCT STRUKTURÁLT ADATOK */}

      {lowestPrice !== null &&
        productImages.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                productJsonLd
              ).replace(/</g, "\\u003c"),
            }}
          />
        )}

      {/* BREADCRUMB STRUKTURÁLT ADATOK */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd
          ).replace(/</g, "\\u003c"),
        }}
      />

      {/* EREDETI TERMÉKADATLAP */}

      <TermekAdatlapClient
        initialProduct={productWithCategory}
        initialVariants={variants}
      />
    </>
  );
}


import type { Metadata } from "next";

const BASE_URL = "https://www.dolce-home.hu";
const PAGE_URL = `${BASE_URL}/egyedi-vaszonkep`;

const TITLE =
  "Egyedi vászonkép készítés saját fotóból";

const DESCRIPTION =
  "Egyedi vászonkép készítés saját fotóból, már 5 990 Ft-tól. Online tervező, 3D előnézet, prémium művészvászon és magyar gyártás.";

export const metadata: Metadata = {
  title: TITLE,

  description: DESCRIPTION,

  alternates: {
    canonical: PAGE_URL,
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
    title: `${TITLE} | Dolce Home`,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: "Dolce Home",
    locale: "hu_HU",
    type: "website",
  },
};

// TERMÉK STRUKTURÁLT ADATOK

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",

  "@id": `${PAGE_URL}#product`,

  name: "Egyedi vászonkép saját fotóból – 30x40 cm",

  description:
    "Egyedi vászonkép készítés saját fényképből, online tervezővel és interaktív 3D előnézettel. Prémium, 380 g/m² művészvászon, szárított fenyőfa vakráma és magyar gyártás.",

  image: [
    `${BASE_URL}/images/mockup.webp`,
  ],

  url: PAGE_URL,

  sku: "DH-EGYEDI-VASZONKEP-30X40",

  brand: {
    "@type": "Brand",
    name: "Dolce Home",
  },

  material:
    "380 g/m² művészvászon és fenyőfa vakráma",

  size: "30x40 cm",

  category:
    "Egyedi vászonképek és fényképes faldekoráció",

  offers: {
    "@type": "Offer",

    url: PAGE_URL,

    price: 7490,

    priceCurrency: "HUF",

    availability: "https://schema.org/InStock",

    itemCondition: "https://schema.org/NewCondition",

    seller: {
      "@type": "Organization",
      name: "Dolce Home",
      url: BASE_URL,
    },
  },
};

// MORZSAMENÜ STRUKTURÁLT ADATOK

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
      name: "Egyedi vászonkép készítés",
      item: PAGE_URL,
    },
  ],
};

export default function EgyediLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            productJsonLd
          ).replace(/</g, "\\u003c"),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd
          ).replace(/</g, "\\u003c"),
        }}
      />

      {children}
    </>
  );
}

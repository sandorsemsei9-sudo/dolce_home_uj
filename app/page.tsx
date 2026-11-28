
"use client";

import Hero from "./components/hero";
import Features from "./components/features";
import Categories from "./components/categories";
import HowItWorks from "./components/how-it-works";
import Newsletter from "./components/newsletter";
import Footer from "./components/footer";
import PopularProducts from "./components/popularproducts";
import Navbar from "./components/navbar";
import NewProducts from "./components/newproducts";

import { products } from "@/data/products";

const BASE_URL = "https://www.dolce-home.hu";

function formatPrice(price: number) {
  return new Intl.NumberFormat("hu-HU").format(price) + " Ft";
}

// KIEMELT TERMÉKEK

const heroProducts = products.filter(
  (product) => product.hero
);

const featuredProducts = products.filter(
  (product) => product.featured
);

const newProducts = products.filter(
  (product) => product.isNew
);

// WEBSITE STRUKTURÁLT ADATOK

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",

  "@id": `${BASE_URL}/#website`,

  name: "Dolce Home",

  url: BASE_URL,

  inLanguage: "hu-HU",

  description:
    "Akciós vászonképek, prémium faliképek és egyedi vászonkép készítés saját fotóból.",

  publisher: {
    "@id": `${BASE_URL}/#organization`,
  },
};

// ONLINE WEBÁRUHÁZ STRUKTURÁLT ADATOK

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",

  "@id": `${BASE_URL}/#organization`,

  name: "Dolce Home",

  url: BASE_URL,

  description:
    "Prémium akciós vászonképek, modern falidekorációk és egyedi vászonképek saját fotóból, magyar gyártással és országos szállítással.",
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#fcf7f2] text-[#2d221e]">

      {/* WEBSITE SEO */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            websiteJsonLd
          ).replace(/</g, "\\u003c"),
        }}
      />

      {/* ONLINE STORE SEO */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            organizationJsonLd
          ).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      <Hero
        products={heroProducts}
        formatPrice={formatPrice}
      />

      <HowItWorks />

      <PopularProducts
        products={featuredProducts}
      />

      <NewProducts
        products={newProducts}
      />

      <Newsletter />

      <Categories />

      <Features />

      <Footer />

    </main>
  );
}

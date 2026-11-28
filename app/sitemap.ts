
import { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const baseUrl = "https://www.dolce-home.hu";

  // 1. AUTOMATIKUS TERMÉKLEKÉRDEZÉS

  const { data: products } = await supabase
    .from("products")
    .select("slug");

  const productUrls = (products || []).map((product) => ({
    url: `${baseUrl}/vaszonkepek/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // 2. AUTOMATIKUS BLOGBEJEGYZÉS-LEKÉRDEZÉS

  const { data: blogs } = await supabase
    .from("posts")
    .select("slug, created_at")
    .eq("published", true);

  const blogUrls = (blogs || []).map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.created_at
      ? new Date(post.created_at)
      : new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // 3. STATIKUS OLDALAK ÉS KATEGÓRIÁK

  const staticPaths = [
    "",
    "/egyedi-vaszonkep",
    "/vaszonkepek",
    "/blog",
    "/kapcsolat",
    "/szallitasi-infok",
    "/aszf",
    "/adatvedelem",
    "/impresszum",
    "/visszakuldes",

    // VÁSZONKÉP KATEGÓRIÁK

    "/vaszonkepek/kategoria/allatvilag",
    "/vaszonkepek/kategoria/termeszet",
    "/vaszonkepek/kategoria/gyerekszoba",
    "/vaszonkepek/kategoria/varosok",
    "/vaszonkepek/kategoria/absztrakt",
    "/vaszonkepek/kategoria/japan-tajkep",
    "/vaszonkepek/kategoria/spiritualis-kepek",
    "/vaszonkepek/kategoria/minimalista",
  ];

  const staticUrls = staticPaths.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority:
      route === "" || route === "/egyedi-vaszonkep"
        ? 1.0
        : 0.7,
  }));

  // 4. TELJES AUTOMATIKUS OLDALTÉRKÉP

  return [
    ...staticUrls,
    ...productUrls,
    ...blogUrls,
  ];
}

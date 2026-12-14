
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.dolce-home.hu"),

  title: {
    default: "Akciós vászonképek és egyedi vászonképek | Dolce Home",
    template: "%s | Dolce Home",
  },

  description:
    "Prémium akciós vászonképek készletről és egyedi vászonkép készítés saját fotóból. Modern faliképek, magyar gyártás és gyors országos szállítás.",

  applicationName: "Dolce Home",
  authors: [{ name: "Dolce Home" }],
  creator: "Dolce Home",
  publisher: "Dolce Home",

  openGraph: {
    title: "Vászonképek és egyedi vászonkép készítés | Dolce Home",
    description:
      "Prémium vászonképek, modern faliképek és egyedi vászonképek saját fotóból, többféle méretben.",
    siteName: "Dolce Home",
    locale: "hu_HU",
    type: "website",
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hu">
      <body className="antialiased font-sans">

        {/* GOOGLE ADS */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-18348332296"
          strategy="afterInteractive"
        />

        <Script id="google-ads-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-18348332296');
          `}
        </Script>

        {children}
      </body>
    </html>
  );
}

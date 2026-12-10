import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { fetchServerCMSData } from "@/lib/serverCMS";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Cost Plus 100 — AU Wholesale & Dropship Hub | 150,000+ SKUs",
  description:
    "Australia's wholesale & dropship hub. 150,000+ SKUs across commercial kitchen, furniture, home living, bedding & outdoor. Nisbets • Dropshipzone • Commercial Direct. Trade prices for resellers & businesses.",
  keywords:
    "wholesale australia, dropship australia, commercial kitchen equipment, furniture wholesale, dropshipzone reseller, nisbets australia, trade prices, reseller account",
  metadataBase: new URL("https://costplus100.com.au"),
  alternates: { canonical: "https://costplus100.com.au/" },
  openGraph: {
    type: "website",
    siteName: "Cost Plus 100",
    title: "Cost Plus 100 — AU Wholesale & Dropship Hub | 150,000+ SKUs",
    description:
      "Australia's wholesale & dropship hub. 150,000+ SKUs across commercial kitchen, furniture, home living, bedding & outdoor.",
    url: "https://costplus100.com.au/",
    images: [{ url: "/og-image.png" }],
    locale: "en_AU",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cost Plus 100 — AU Wholesale & Dropship Hub | 150,000+ SKUs",
    description: "Australia's wholesale & dropship hub. 150,000+ SKUs. Trade prices for resellers & businesses.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const serverCMSData = await fetchServerCMSData()
  return (
    <html lang="en" className={inter.className}>
      <head>
        <link rel="preload" as="image" href="/images/herosection.webp" fetchPriority="high" />
        <link rel="dns-prefetch" href="https://bqtzxoteoucvioxqgfpc.supabase.co" />
        <link rel="preconnect" href="https://bqtzxoteoucvioxqgfpc.supabase.co" />
        <link rel="dns-prefetch" href="https://connect.facebook.net" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet" />
        <meta name="geo.region" content="AU-NSW" />
        <meta name="geo.placename" content="Eastern Creek, New South Wales" />
        <meta name="theme-color" content="#2563EB" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Cost Plus 100",
              url: "https://costplus100.com.au",
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: "https://costplus100.com.au/products?q={search_term_string}",
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#f8f9ff]">
        <Providers initialCMSData={serverCMSData}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}

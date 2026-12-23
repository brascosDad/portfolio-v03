import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { Nav } from "@/components/nav";
import { GA4_MEASUREMENT_ID } from "@/lib/analytics";

// Fonts ship with the site (src/app/fonts, OFL, latin subset from Fontsource)
// so the build never fetches Google Fonts; that fetch failed Vercel builds at random.
const hankenGrotesk = localFont({
  src: "./fonts/hanken-grotesk-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-hanken",
  display: "swap",
});

const roboto = localFont({
  src: "./fonts/roboto-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-roboto",
  display: "swap",
});

const alfaSlabOne = localFont({
  src: "./fonts/alfa-slab-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-alpha-slab",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

// The Cardlytics tool's own typeface, for its rebuilt screen
const montserrat = localFont({
  src: "./fonts/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

// The picture in a shared link is src/app/opengraph-image.jpg: the hood open on the engine bay
const DESCRIPTION = "I’m a designer who builds with AI. Mechanical engineer turned product designer, ten years in.";

export const metadata: Metadata = {
  title: "Ernest Son — Lead Product Designer",
  description: DESCRIPTION,
  metadataBase: new URL("https://ernestleeson.com"),
  openGraph: { title: "Ernest Son — Lead Product Designer", description: DESCRIPTION, url: "/", siteName: "Ernest Son", type: "website" },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${hankenGrotesk.variable} ${roboto.variable} ${alfaSlabOne.variable} ${spaceGrotesk.variable} ${inter.variable} ${montserrat.variable}`}>
      <body>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GA4_MEASUREMENT_ID}');
          `}
        </Script>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}

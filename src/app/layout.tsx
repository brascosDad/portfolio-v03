import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { Nav } from "@/components/nav";
import { TweakPanel } from "@/components/system/tweak-panel";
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

export const metadata: Metadata = {
  title: "Ernest Son — Lead Product Designer",
  description:
    "Portfolio of Ernest Son, a Lead Product Designer who designs systems that people and AI agents can both follow.",
  icons: {
    icon: "/logo.svg",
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
        {process.env.NEXT_PUBLIC_VERCEL_ENV !== "production" && <TweakPanel />}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { LiveContentSync } from "@/components/LiveContentSync";
import { AppStartupLoader } from "@/components/AppStartupLoader";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { CookieConsent } from "@/components/CookieConsent";
import { JsonLd } from "@/components/JsonLd";
import {
  organizationJsonLd,
  siteUrl,
  socialImagePath,
  websiteJsonLd
} from "@/lib/seo";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "VAM Reality",
  title: {
    default: "VAM Reality | Multimedia Design and Production Studio",
    template: "%s | VAM Reality"
  },
  description:
    "VAM Reality creates immersive digital experiences through creative design, live event production, projection mapping and multimedia technology.",
  robots: {
    index: true,
    follow: true
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "VAM Reality",
    locale: "en_US",
    title: "VAM Reality | Multimedia Design and Production Studio",
    description:
      "VAM Reality creates immersive digital experiences through creative design, live event production, projection mapping and multimedia technology.",
    images: [
      {
        url: socialImagePath,
        alt: "VAM Reality multimedia design and production studio"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "VAM Reality | Multimedia Design and Production Studio",
    description:
      "VAM Reality creates immersive digital experiences through creative design, live event production, projection mapping and multimedia technology.",
    images: [socialImagePath]
  },
  icons: {
    icon: [
      {
        url: "https://www.vamreality.pro/favicon.ico",
        sizes: "any",
        type: "image/x-icon"
      },
      {
        url: "https://www.vamreality.pro/favicon-48.png",
        sizes: "48x48",
        type: "image/png"
      },
      {
        url: "https://www.vamreality.pro/favicon-96.png",
        sizes: "96x96",
        type: "image/png"
      },
      {
        url: "https://www.vamreality.pro/favicon-192.png",
        sizes: "192x192",
        type: "image/png"
      }
    ],
    apple: "https://www.vamreality.pro/favicon-192.png"
  },
  appleWebApp: {
    capable: true,
    title: "VAM",
    statusBarStyle: "black"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={montserrat.variable}>
        <GoogleAnalytics />
        <CookieConsent />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [organizationJsonLd, websiteJsonLd]
          }}
        />
        <AppStartupLoader />
        {children}
        <LiveContentSync />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { LiveContentSync } from "@/components/LiveContentSync";
import { AppStartupLoader } from "@/components/AppStartupLoader";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap"
});

export const metadata: Metadata = {
  title: {
    default: "VAM — Multimedia Design & Execution Studio",
    template: "%s — VAM"
  },
  description:
    "VAM creates immersive digital experiences, concerts, projection mapping and technical production.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "VAM - Reality",
    statusBarStyle: "black"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={montserrat.variable}>
        <AppStartupLoader />
        {children}
        <LiveContentSync />
      </body>
    </html>
  );
}

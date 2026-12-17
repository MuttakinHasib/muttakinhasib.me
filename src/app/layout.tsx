import React from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Caveat, IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { getRequestOrigin } from "@/lib/origin";
import { profile } from "@/data/profile";
import { PortfolioProvider } from "@/components/providers/PortfolioProvider";
import { TransitionProvider } from "@/components/providers/TransitionProvider";
import { Preloader } from "@/components/chrome/Preloader";
import { Header } from "@/components/chrome/Header";
import { MenuDrawer } from "@/components/chrome/MenuDrawer";
import { EdgeRulers } from "@/components/chrome/EdgeRulers";
import { XRayOverlay } from "@/components/chrome/XRayOverlay";
import { DiscoveryDock } from "@/components/chrome/DiscoveryDock";
import { Footer } from "@/components/chrome/Footer";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-caveat",
  display: "swap",
});

const INIT_SCRIPT = `(function(){try{if(localStorage.getItem('hasib-theme')==='dark'){document.documentElement.dataset.theme='dark';}if(sessionStorage.getItem('hasib-intro-seen')==='1'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('intro-done');}}catch(e){}})();`;

export async function generateMetadata(): Promise<Metadata> {
  const origin = await getRequestOrigin();

  return {
    metadataBase: new URL(origin),
    title: {
      default: `${profile.name} — ${profile.title}`,
      template: `%s · ${profile.shortName}`,
    },
    description: profile.description,
    alternates: {
      canonical: origin,
    },
    openGraph: {
      type: "website",
      url: origin,
      siteName: `${profile.wordmark}.`,
      title: `${profile.name} — ${profile.title}`,
      description: profile.description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${profile.name} — ${profile.title}`,
      description: profile.description,
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable} ${caveat.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="flex min-h-dvh flex-col bg-[var(--paper)] text-[var(--ink)]"
      >
        <PortfolioProvider>
          <TransitionProvider>
            <Preloader />
            <Header />
            <MenuDrawer />
            <EdgeRulers />
            <XRayOverlay />
            <main className="flex-1">{children}</main>
            <Footer />
            <DiscoveryDock />
          </TransitionProvider>
        </PortfolioProvider>
      </body>
    </html>
  );
}

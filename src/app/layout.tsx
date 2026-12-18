import React from "react";
import type { Metadata, Viewport } from "next";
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
  display: "optional",
});

const INIT_SCRIPT = `(function(){try{var d=document.documentElement;var dark=localStorage.getItem('hasib-theme')==='dark';if(dark){d.dataset.theme='dark';}var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',dark?'#0f0f11':'#f4f4f2');}if(sessionStorage.getItem('hasib-intro-seen')==='1'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro-done');}}catch(e){}})();`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f4f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f11" },
  ],
};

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
        className="flex min-h-svh flex-col bg-[var(--paper)] text-[var(--ink)]"
      >
        <PortfolioProvider>
          <TransitionProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[250] focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--paper)]"
            >
              Skip to main content
            </a>
            <Preloader />
            <Header />
            <MenuDrawer />
            <EdgeRulers />
            <XRayOverlay />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              {children}
            </main>
            <Footer />
            <DiscoveryDock />
          </TransitionProvider>
        </PortfolioProvider>
      </body>
    </html>
  );
}

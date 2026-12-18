import React from "react";
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { getCanonicalOrigin } from "@/lib/origin";
import { HeroSection } from "@/components/home/HeroSection";
import { BuildScrollytellingSection } from "@/components/home/BuildScrollytellingSection";
import { StanceSection } from "@/components/home/StanceSection";
import { CapabilitiesFanSection } from "@/components/home/CapabilitiesFanSection";
import { SelectedWorkSection } from "@/components/home/SelectedWorkSection";
import { NotesPreviewSection } from "@/components/home/NotesPreviewSection";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const origin = getCanonicalOrigin();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: origin,
        name: `${profile.name} — ${profile.title}`,
        description: profile.description,
      },
      {
        "@type": "Person",
        "@id": `${origin}/#person`,
        name: profile.name,
        url: origin,
        jobTitle: profile.title,
        email: `mailto:${profile.email}`,
        sameAs: [profile.github, profile.linkedin],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Dhaka",
          addressCountry: "BD",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection />
      <BuildScrollytellingSection />
      <StanceSection />
      <CapabilitiesFanSection />
      <SelectedWorkSection />
      <NotesPreviewSection />
      <ContactCtaSection />
    </>
  );
}

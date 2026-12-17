import React from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { BuildScrollytellingSection } from "@/components/home/BuildScrollytellingSection";
import { StanceSection } from "@/components/home/StanceSection";
import { CapabilitiesFanSection } from "@/components/home/CapabilitiesFanSection";
import { SelectedWorkSection } from "@/components/home/SelectedWorkSection";
import { NotesPreviewSection } from "@/components/home/NotesPreviewSection";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

export default function HomePage() {
  return (
    <>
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

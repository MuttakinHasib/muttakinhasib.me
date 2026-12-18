import React from "react";
import type { Metadata } from "next";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { ContactHubClient } from "@/components/contact/ContactHubClient";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Direct contact channels, Resume PDF, and Dhaka GMT+6 availability for Muttakin Islam Hasib.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    url: "/contact",
    title: "Contact · Hasib",
    description:
      "Direct contact channels, Resume PDF, and Dhaka GMT+6 availability for Muttakin Islam Hasib.",
  },
};

export default function ContactPage() {
  return (
    <div className="pt-[calc(var(--nav-h)+3rem)] pb-28">
      <section data-chapter="Contact" className="shell space-y-12">
        <div className="space-y-4">
          <div className="label text-[var(--steel)]">Direct Channels · Dhaka GMT+6</div>
          <KineticHeading
            as="h1"
            text="Say hello."
            entrance
            data-x="Heading"
            className="display-1 text-[var(--ink)]"
          />
          <p className="lead max-w-[40ch]">
            Reach out directly by email, inspect my GitHub and LinkedIn, or launch the structured
            three-step brief.
          </p>
        </div>

        <ContactHubClient />
      </section>
    </div>
  );
}

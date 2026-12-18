import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { profile } from "@/data/profile";

export const alt = `${profile.name} — ${profile.title}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const FONTS_DIR = join(process.cwd(), "src/assets/fonts");

const bricolageSemiBold = readFile(join(FONTS_DIR, "BricolageGrotesque-SemiBold.ttf"));
const spaceGroteskRegular = readFile(join(FONTS_DIR, "SpaceGrotesk-Regular.ttf"));
const spaceGroteskSemiBold = readFile(join(FONTS_DIR, "SpaceGrotesk-SemiBold.ttf"));
const ibmPlexMonoRegular = readFile(join(FONTS_DIR, "IBMPlexMono-Regular.ttf"));

export default async function OpenGraphImage() {
  const [bricolageData, spaceRegularData, spaceSemiBoldData, monoData] = await Promise.all([
    bricolageSemiBold,
    spaceGroteskRegular,
    spaceGroteskSemiBold,
    ibmPlexMonoRegular,
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f4f4f2",
          backgroundImage:
            "linear-gradient(to right, rgba(18, 18, 20, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(18, 18, 20, 0.045) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          color: "#121214",
          padding: "64px 76px 56px",
          fontFamily: "Space Grotesk",
          position: "relative",
        }}
      >
        {/* Top studio bar: Brand mark + wordmark & location metadata */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="40" height="40" viewBox="0 0 32 32">
              <rect width="32" height="32" rx="7" fill="#121214" />
              <path
                d="M7 6H10.2V13.1C11.05 11.8 12.5 11.1 14.2 11.1C17.2 11.1 19.2 12.95 19.2 16.2V24H16V16.6C16 14.85 14.95 13.95 13.35 13.95C11.6 13.95 10.2 15.1 10.2 17.05V24H7Z"
                fill="#f4f4f2"
              />
              <circle cx="23.5" cy="22" r="2.15" fill="#ff3e3e" />
            </svg>
            <div
              style={{
                display: "flex",
                fontSize: 32,
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              <span>{profile.wordmark}</span>
              <span style={{ color: "#ff3e3e" }}>.</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: "IBM Plex Mono",
              fontSize: 15,
              color: "#62626a",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: "#ff3e3e",
              }}
            />
            <span>Dhaka · GMT+6 · 7+ Years</span>
          </div>
        </div>

        {/* Center editorial hero block */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              fontFamily: "IBM Plex Mono",
              fontSize: 15,
              color: "#62626a",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            {`${profile.name} — ${profile.title}`}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Bricolage Grotesque",
              fontSize: 74,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
            }}
          >
            <span style={{ color: "#121214" }}>I build production</span>
            <div style={{ display: "flex", color: "#4a4a50" }}>
              <span>AI products &amp; systems</span>
              <span style={{ color: "#ff3e3e" }}>.</span>
            </div>
          </div>

          <div
            style={{
              fontSize: 24,
              fontWeight: 400,
              color: "#4a4a50",
              maxWidth: 840,
              lineHeight: 1.45,
            }}
          >
            One person, both sides: interactive canvas craft and multi-tenant backend systems.
          </div>
        </div>

        {/* Bottom technical hairline bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(18, 18, 20, 0.14)",
            paddingTop: 22,
            fontFamily: "IBM Plex Mono",
            fontSize: 15,
            color: "#62626a",
            letterSpacing: "0.06em",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, textTransform: "uppercase" }}>
            <span>AI Products</span>
            <span style={{ color: "rgba(18, 18, 20, 0.28)" }}>·</span>
            <span>120 FPS Canvas</span>
            <span style={{ color: "rgba(18, 18, 20, 0.28)" }}>·</span>
            <span>Multi-Tenant SaaS</span>
          </div>
          <span style={{ color: "#121214" }}>muttakinhasib.me</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Bricolage Grotesque",
          data: bricolageData,
          style: "normal",
          weight: 600,
        },
        {
          name: "Space Grotesk",
          data: spaceRegularData,
          style: "normal",
          weight: 400,
        },
        {
          name: "Space Grotesk",
          data: spaceSemiBoldData,
          style: "normal",
          weight: 600,
        },
        {
          name: "IBM Plex Mono",
          data: monoData,
          style: "normal",
          weight: 400,
        },
      ],
    }
  );
}

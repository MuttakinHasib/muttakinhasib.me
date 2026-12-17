import { ImageResponse } from "next/og";

export const alt = "Muttakin Islam Hasib — Senior Full Stack Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          color: "#121214",
          padding: "72px 80px",
          fontFamily: "system-ui, sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", fontSize: 38, fontWeight: 700, letterSpacing: "-0.03em" }}>
            <span>muttakin</span>
            <span style={{ color: "#ff3e3e" }}>.</span>
          </div>
          <div
            style={{
              fontSize: 18,
              color: "#62626a",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Dhaka · GMT+6 · 7+ Years
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 600,
              lineHeight: 0.96,
              letterSpacing: "-0.04em",
            }}
          >
            Take a closer look.
          </div>
          <div style={{ fontSize: 28, color: "#4a4a50", maxWidth: 820, lineHeight: 1.4 }}>
            Senior Full Stack Engineer — interactive craft and backend systems.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(18, 18, 20, 0.14)",
            paddingTop: 24,
            fontSize: 20,
            color: "#62626a",
          }}
        >
          <span>Muttakin Islam Hasib</span>
          <span>AI Products · Canvas Editors · Multi-Tenant SaaS</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

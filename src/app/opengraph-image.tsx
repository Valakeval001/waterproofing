import { ImageResponse } from "next/og";

export const alt = "Vala Waterproofing — Waterproofing & Roofing Contractor in Mumbai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#06112A",
          backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          padding: 72,
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="4" fill="#0B1C3F" stroke="rgba(255,255,255,0.2)" />
            <path d="M7.5 18.5 20 8.5l12.5 10" fill="none" stroke="#FFB703" strokeWidth="3.4" />
            <path d="M11.5 19.5 20 31.5l8.5-12" fill="none" stroke="#fff" strokeWidth="3.4" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: 8 }}>VALA</span>
            <span style={{ fontSize: 16, letterSpacing: 7, color: "rgba(255,255,255,0.6)" }}>WATERPROOFING</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 80, height: 6, background: "#FFB703", marginBottom: 28 }} />
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, maxWidth: 900 }}>Protecting Structures. Building Confidence.</div>
          <div style={{ fontSize: 28, marginTop: 24, color: "rgba(255,255,255,0.7)" }}>Waterproofing · Roofing · Protective Coatings — Mumbai</div>
        </div>
      </div>
    ),
    size,
  );
}

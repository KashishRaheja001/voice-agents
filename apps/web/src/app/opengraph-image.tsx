import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const alt = `${BRAND.name}: Voice AI agents`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#faf8f6", color: "#1a1a1a" }}>
        <div style={{ fontSize: 40, color: "#ff5c00", fontWeight: 700 }}>{BRAND.name}</div>
        <div style={{ fontSize: 78, fontWeight: 700, lineHeight: 1.1, marginTop: 24 }}>Voice agents that talk to</div>
        <div style={{ fontSize: 78, fontWeight: 700, lineHeight: 1.1, color: "#ff5c00" }}>your customers.</div>
        <div style={{ fontSize: 32, marginTop: 36, color: "#6b7280" }}>Custom AI phone agents + dashboard, in Hindi, Hinglish and English</div>
      </div>
    ),
    size
  );
}

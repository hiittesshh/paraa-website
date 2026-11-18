import { ImageResponse } from "next/og";

export const alt = "Paraa Capital: two baskets for residents of India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Brand colours from docs/design-tokens.md: ink-900 #272A33 surface, gold-500 #FDC037 accent.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#272A33",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", width: 96, height: 8, background: "#FDC037", marginBottom: 40 }} />
        <div style={{ display: "flex", fontSize: 96, fontWeight: 700, color: "#FDC037" }}>Paraa Capital</div>
        <div style={{ display: "flex", fontSize: 52, marginTop: 24, lineHeight: 1.2 }}>
          Two baskets for residents of India
        </div>
      </div>
    ),
    size,
  );
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Paraa Capital: two baskets for residents of India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Rebrand (23 Nov 2026): the logo tile (src/assets/paraa-mark.svg) on ink, Primary-green rule, gold-3 name.
export default async function OpengraphImage() {
  const svg = await readFile(join(process.cwd(), "src/assets/paraa-mark.svg"));
  const logo = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "80px",
          background: "#1D3C2F",
          color: "#FFFFFF",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
        <img src={logo} width={280} height={263} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", width: 96, height: 8, background: "#006336", marginBottom: 36 }} />
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, color: "#C3A457", letterSpacing: 2 }}>
            Paraa Capital
          </div>
          <div style={{ display: "flex", fontSize: 46, marginTop: 20, lineHeight: 1.2 }}>Two baskets for residents of India</div>
        </div>
      </div>
    ),
    size,
  );
}

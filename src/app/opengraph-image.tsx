import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_COLORS } from "@/lib/brand-colors";

export const alt = "Paraa Capital: two baskets for residents of India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// App theme: the logo tile (src/assets/paraa-mark.svg) on deep green with one glow, a gold line and a gold name.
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
          backgroundColor: BRAND_COLORS.deep,
          backgroundImage: `radial-gradient(circle at 88% 12%, ${BRAND_COLORS.glow}, ${BRAND_COLORS.deep} 60%)`,
          color: BRAND_COLORS.white,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
        <img src={logo} width={280} height={263} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", width: 96, height: 8, background: BRAND_COLORS["gold-line"], marginBottom: 36 }} />
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, color: BRAND_COLORS.gold, letterSpacing: 2 }}>
            Paraa Capital
          </div>
          <div style={{ display: "flex", fontSize: 46, marginTop: 20, lineHeight: 1.2 }}>Two baskets for residents of India</div>
        </div>
      </div>
    ),
    size,
  );
}

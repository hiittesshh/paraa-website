// The theme's colours as literals, only for tools that can't read CSS variables: the Next metadata API (themeColor) and the
// share images (next/og). The values live in globals.css; brand-colors.test.ts fails if the two ever differ.

export const BRAND_COLORS = {
  stone: "#F2F0EA",
  white: "#FFFFFF",
  deep: "#014134",
  glow: "#12634D",
  gold: "#F3D08A",
  "gold-line": "#DDA542",
} as const;
